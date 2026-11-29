# Conceptual Database Design

**Status:** Initial model for discussion only. No Prisma schema, migration, connection, or database operation was performed. Names are conceptual and may change after product, tax, shipping, and fulfillment decisions.

## Design principles

1. PostgreSQL is the proposed source of truth for users, catalog, inventory, carts, orders, payment records, localization settings, and audit events.
2. Enforce invariants in database constraints and transactional domain services; client state and admin UI are not authoritative.
3. Store money as integer minor units with an ISO currency code. INR is the provisional launch assumption to confirm; do not mix currencies in one order.
4. Preserve immutable order-time facts: product/variant identifiers plus SKU/name/variant/price/tax/shipping/address snapshots. Product edits must not rewrite past orders.
5. Separate order status from payment and fulfillment state. Phase 1 has no gateway; a payment placeholder is not evidence of payment.
6. Use explicit lifecycle states, timestamps, actor IDs, and status history for operational transitions.
7. Define retention, deletion, soft-delete, and anonymization rules before storing customer personal information.

## Entity map

```text
User 1---0..1 CustomerProfile
User *---* Role ---* Permission
User 1---* Address
Category 1---* CategoryTranslation
Category 1---* ProductCategory *---1 Product
Product 1---* ProductTranslation
Product 1---* ProductVariant 1---* ProductImage
ProductVariant 1---1 InventoryBalance 1---* StockMovement
User? 1---* Cart 1---* CartItem *---1 ProductVariant
User 1---* Order 1---* OrderItem *---0..1 ProductVariant
Order 1---* OrderStatusHistory
Order 1---* PaymentRecord (optional/future)
Locale 1---* translations / LocalizationSetting
User? 1---* AdminActivityLog
```

## Proposed entities and key fields

### Identity and access

| Entity | Important fields and constraints |
|---|---|
| `User` | `id`, normalized unique login identifier(s), password hash or provider identity reference, `status` (pending/active/locked/disabled), verified timestamps, `createdAt`, `updatedAt`. Do not store plaintext secrets. Decide whether phone/email can independently identify the same account. |
| `CustomerProfile` | `userId` unique FK, display name and optional customer preferences/locale. Keep sensitive attributes out unless the business needs them. |
| `Role` | Unique stable key such as customer/catalog-manager/order-operator/inventory-manager/support/finance/super-admin; display name and system-managed flag. Final role matrix requires approval. |
| `Permission` | Unique resource/action key; avoid relying only on UI navigation visibility. |
| `UserRole` | Composite unique `(userId, roleId)`, assigned/revoked actor and timestamps. If role scope is needed, add a store/region scope rather than broad global rights. |
| `RolePermission` | Composite unique `(roleId, permissionId)`. Changes to privileged assignments are audit logged. |
| `Address` | `userId`, recipient name, phone, address lines, locality, district/city, state code, postal code, country code, optional label, default flag. Validate delivery eligibility server-side. Order address snapshot is separate and immutable. |

Auth sessions/accounts/verification tokens should follow the selected authentication provider's supported model. Prefer revocable sessions or a mechanism that checks account/session version on protected requests. Never treat role claims in an old JWT as permanently authoritative after role revocation.

### Localization

| Entity | Important fields and constraints |
|---|---|
| `Locale` | `code` (BCP 47, unique), `nativeName`, English display name, enabled flag, default flag, sort order, optional fallback locale, date/number conventions. Enforce one default enabled locale. |
| `LocalizationSetting` | Key/value settings for locale availability and fallback/publishing policy, or normalized settings columns if settings are known. Avoid untyped arbitrary configuration for security-sensitive behavior. |
| `ProductTranslation` | FK `productId`, FK or code `locale`, localized name, short/full description, slug, SEO title/description, translation status/reviewer timestamps. Unique `(productId, locale)` and unique `(locale, slug)` for live routes as policy requires. |
| `CategoryTranslation` | FK `categoryId`, locale, name, description, slug and SEO fields; unique `(categoryId, locale)` and locale slug uniqueness. |
| Translation workflow metadata | Draft/review/published state, translator/reviewer IDs, timestamps, source revision. Prefer explicit columns or a dedicated revision table over opaque JSON. |

English and the nine named Indian languages should be represented as configurable locales, not enum values embedded across the schema. Add new locales without schema migrations. UI message catalogs can remain in code; product/category translation content is database-managed.

### Catalog and media

| Entity | Important fields and constraints |
|---|---|
| `Category` | `id`, nullable `parentId`, stable code, sort order, active/deleted state, timestamps. Parent-child cycles must be prevented by service/constraint strategy. Localized names belong in translations. |
| `Product` | Stable ID, status (draft/active/archived), brand if needed, product type, publication time, SEO/canonical policy, timestamps. Keep merchandising copy in translations. |
| `ProductCategory` | Many-to-many link with primary-category marker and sort order. Enforce at most one primary category per product. |
| `ProductVariant` | `productId`, unique SKU, variant option values, barcode if needed, base/compare-at price in minor units, currency, tax classification reference if approved, active state, weight/dimensions only if shipping needs them. Unique SKU; nonnegative price and valid quantity constraints. |
| `ProductImage` | Variant or product FK, object key/public URL, alt text by locale where required, sort order, role (primary/gallery), dimensions, upload actor, lifecycle state. Never trust client-supplied MIME/size metadata. |
| `ProductAttributeDefinition` / `ProductAttributeValue` (optional) | Category-specific filters and specifications. Use typed definitions for filterable values; avoid an unbounded JSON blob as the only source for search/filter correctness. Decide after product domain is approved. |

### Inventory

| Entity | Important fields and constraints |
|---|---|
| `InventoryBalance` | One row per variant and stock location: `variantId`, `locationId`, `onHand`, `reserved`, version/update timestamp. Enforce `onHand >= 0`, `reserved >= 0`, and `reserved <= onHand` if that matches the chosen reservation model. |
| `StockMovement` | Append-only `variantId`, location, signed quantity delta, movement type, source reference (order/adjustment/receipt/return), reason, actor, idempotency key, created timestamp. Unique idempotency key within its scope. Correct mistakes with compensating movements, not silent edits. |
| `StockReservation` | Optional explicit rows by order/item/variant, quantity, state (held/committed/released/expired), expiry, and idempotency key. Enables release policy and race-safe lifecycle. |
| `StockLocation` | Only needed if more than one warehouse/store is approved. Avoid inventing multi-warehouse operations before confirmation, but keep the relationship extensible. |

The availability equation and whether `onHand` includes reserved stock must be defined once. A recommended common interpretation is `available = onHand - reserved`; order placement atomically reserves available units, shipment reduces on-hand and reservation, and cancellation releases reservation. This is a proposal and requires approval against the actual fulfillment process.

### Cart and order

| Entity | Important fields and constraints |
|---|---|
| `Cart` | Optional `userId` for authenticated cart, optional hashed guest token if guest carts are approved, locale, currency, expiry, status. Prevent multiple unintended active carts according to selected policy. |
| `CartItem` | `cartId`, `variantId`, quantity, created/updated times; unique `(cartId, variantId)`. Validate quantity bounds and current product availability when reading and submitting. Cart price is indicative only. |
| `Order` | Unique human-safe order number; `userId`; order state; selected payment method key; separate payment state; currency; subtotal, discount, tax, shipping, grand total in minor units; address snapshots; locale; idempotency key; placed/confirmed/cancelled timestamps; source. Never allow client-set amounts. |
| `OrderItem` | Product/variant FKs nullable if catalog deletion policy requires, immutable SKU/name/variant/price/tax/discount/quantity/line-total snapshots, optional image reference. Enforce positive quantity and arithmetic consistency in service and tests. |
| `OrderStatusHistory` | `orderId`, from/to state, actor (`User` or system), reason/code, safe metadata, request/correlation ID, timestamp. Append-only to normal application roles. |
| `PaymentMethod` | Configurable enabled method, customer-facing localized label/instructions, method type, eligibility/rules, sort order. Secrets/provider credentials never belong here. Approve COD/manual/no-payment choices before enabling. |
| `PaymentRecord` | Optional future placeholder: order FK, provider, external reference, attempt number, amount/currency, state (created/pending/authorized/captured/failed/refunded/partially-refunded), idempotency key, timestamps. Phase 1 must not create a captured payment record without evidence. Use a separate `PaymentEvent`/webhook log with signature verification and dedupe when gateway work begins. |
| `Fulfillment` (future-ready) | Carrier/service, tracking reference, state and timestamps; add only when shipping workflow is defined. Do not overload order/payment state. |

Keep monetary/tax and address snapshots sufficient to explain the order later even if catalog, customer address, or business tax configuration changes. Define whether soft-deleted products/users preserve foreign keys or use nullable snapshot references; do not cascade-delete orders.

### Audit and asynchronous work

| Entity | Important fields and constraints |
|---|---|
| `AdminActivityLog` | Actor ID, action/resource, target ID, timestamp, request ID, outcome, selected before/after fields or redacted diff, source IP only under approved retention policy. Exclude passwords, tokens, full payment details, and unnecessary PII. Append-only for application operators. |
| `OutboxEvent` | Event ID, type, aggregate reference, safe payload, locale, created/available/processed timestamps, retry count, delivery state. Unique event ID; worker uses idempotent delivery. Protect PII in payload and delete by retention policy. |
| `IdempotencyRecord` (optional) | Actor/scope/key, request hash, resulting resource ID and response status; unique key scoped by actor/operation, expiry policy. Needed for order submission and future payment events. |

## Critical relationships and deletion policy

- A customer owns their cart, addresses, and orders. Every read and mutation checks the authenticated user ID against the resource owner at the data/service boundary.
- Admin identities and customers may share a `User` table but permissions must be explicit. Alternatively separate staff/customer identity tables if the chosen auth provider or compliance model favors isolation; this is an architecture decision.
- Category nesting is self-referential. Products may appear in multiple categories; translations are one row per entity/locale.
- Variant is the sellable unit and owns SKU, price, stock, and order quantity. Product-level display fields do not replace variant-level validation.
- Order items preserve data even when a catalog item is archived. Delete/retention must never erase financial/operational history unexpectedly.
- Payment records belong to orders but have their own lifecycle; no `Order.status = PAID` shortcut should conflate fulfillment and settlement.

## Integrity rules to enforce

1. Normalize and constrain unique identifiers; apply uniqueness to SKU, locale code, order number, live localized slugs, and provider event/idempotency identifiers.
2. Validate positive quantities, nonnegative prices and stock, valid locale, valid state transitions, and all amount arithmetic.
3. Create the order, snapshots, stock reservations/movements, initial history, and outbox event atomically where they form one business operation.
4. Re-read and validate catalog price/status/serviceability/inventory in the same transaction used to reserve stock. Never trust browser totals or stale cart prices.
5. Use conditional stock updates/locking and handle contention safely; add concurrent order tests before release.
6. Restrict state transitions to a named policy function; append history for each accepted transition, including actor and reason.
7. Idempotently handle repeated order submissions, worker retries, and future gateway callbacks.
8. Use FK and delete behavior deliberately. Avoid cascades from users/products to orders, movements, payment records, and audit logs.
9. Use migrations with review, backup/restore plan, isolated test/preview databases, and controlled production rollout. No migrations or DB connections were run for this plan.

## Unresolved schema choices

Product category/attributes, per-location stock, guest carts, address verification, tax representation, price inclusivity, promotion/coupon rules, shipping quotes, account uniqueness, image translation/alt workflow, stock reservation timing, order/payment state machines, soft-delete/retention, and report/audit retention must be confirmed before final schema and migrations.
