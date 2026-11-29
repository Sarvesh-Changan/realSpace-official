# Admin Dashboard Specification

## Goals and access model

Provide an operational workspace for catalog, localization, stock, customers, and orders. Admin functions must be server-authorized by permission and record security-relevant activity. The dashboard is not an all-powerful single-role area by default.

Suggested initial roles, subject to business approval:

| Role | Typical scope |
|---|---|
| Super admin | Staff, role assignments, security settings, all modules. Require MFA/step-up. |
| Catalog manager | Products, categories, variants, images, publication, merchandising. |
| Translator/reviewer | Assigned locale content; draft/review/publish permissions as configured. |
| Inventory operator | Stock receiving/adjustments, reservations, low-stock views; no price or role administration. |
| Order operator/support | Customer/order lookup, approved status transitions, notes and service actions; restricted export. |
| Finance/report viewer | Approved totals/reports/payment records when introduced; no credential management. |

One person may hold multiple roles. Build a permission matrix and scope rules before implementing staff management. Hide inaccessible navigation for usability, but enforce permissions again on every server read and write.

## Navigation and dashboard overview

Persistent shell: brand, current staff identity, locale selector for admin UI, primary navigation, breadcrumbs, search/quick jump where useful, help, and secure sign-out. Dashboard overview widgets should be permission-aware and show freshness timestamps and links to source records.

Potential overview cards: new/unconfirmed orders, orders needing action, low-stock items, draft products, missing translations, recent activity, and service/queue alerts. Do not expose customer PII or revenue figures to roles without permission. Metrics and date ranges require defined business meaning.

## Modules

### Products and variants

- Search/filter by SKU, localized name, status, category, stock state, and updated date.
- Create/edit localized product content, specifications, images, category relationships, SEO fields, and publication status.
- Manage variants/SKUs, price, applicable currency/tax classification, attributes, active status, and image association.
- Draft/preview/publish workflow; warn about missing required locale fields and effect on live routes.
- Validate slug uniqueness by locale and show redirects/impact on SEO if a slug changes.
- Never permit unsupported HTML or arbitrary script content in product content.

### Categories

- Parent/child hierarchy editor with cycle prevention, ordering, active status, locale translations, descriptions, images, and SEO metadata.
- Prevent archiving/deleting a category without showing dependent products and requiring an explicit reassignment/unpublish policy.

### Inventory

- Variant/location stock view with on-hand, reserved, available, threshold, and last movement.
- Receive stock, adjust stock with reason, review movement history, resolve reservation exceptions, and view low-stock report.
- Restrict direct balance editing. Every adjustment creates an append-only stock movement with actor/reason and idempotency protection.
- Show concurrency-safe current state; require confirmation for bulk operations and export a preview before committing.

### Orders

- Search by order number/customer identifier/status/date; mask sensitive fields by default.
- Order detail displays immutable line, address, totals, locale, payment method and separate payment state, status timeline, and safe internal notes.
- Explicit transition actions with allowed next states, confirmation, required reason for cancellation/exception, and permission checks.
- Do not let staff mark gateway payment as captured without verified provider/reconciliation evidence. Gateway operations are out of Phase 1.
- Provide an auditable cancellation/restock workflow; never silently change inventory or historical totals.

### Customers

- Search by verified email/phone/order number with role-gated access and PII masking.
- View account status, addresses and order history only as operationally necessary.
- Account disable/session revocation and data export/deletion requests should follow approved privacy policy and preserve required order records.
- Avoid mass customer export unless a dedicated permission, reason, audit entry, and approval policy exist.

### Languages and translations

- Manage enabled locales/default/fallback and launch publication state.
- Show translation completeness, stale source revisions, and review status by product/category/locale.
- Side-by-side editing and preview use actual localized storefront layout, not only raw text fields.
- Assign translators/reviewers, track publication/review history, prevent empty required fields, and provide bulk import/export with schema validation and audit.
- Locale changes that affect routes or canonical URLs require redirect/SEO preview.

### Homepage content, banners, and website settings

- Manage curated product/category sections, ordering, locale copy, scheduled visibility, and media.
- Banner controls include locale, image desktop/mobile renditions, alt text, destination allowlist, start/end time, and draft preview.
- Website settings expose typed, validated values only. Secrets, provider credentials, and arbitrary HTML are not edited in ordinary CMS fields.
- Protect JSON-LD/meta/rendered script contexts against injection. Require preview/review/publish for high-impact content.

### Staff, roles, and audit

- Invite/deactivate staff; assign least-privilege roles; require strong authentication/MFA policy for privileged actions.
- Prevent self-elevation and lockout of the last super admin. Sensitive role changes require confirmation and are logged.
- Audit search/filter by actor/action/target/date/outcome. Restrict log access; redact secrets and unnecessary PII.
- Session review/revoke support if the selected authentication system allows it.

### Reports

Potential reports: order volume/status aging, sell-through, stock movements, low stock, cancellation reasons, localized catalog completeness, and (later) payment reconciliation. Confirm definitions, date/time zone, tax treatment, role visibility, PII columns, retention, and export controls before building.

## Shared interaction requirements

- Responsive table/card layouts with stable sorting and pagination; no unbounded result lists.
- Clear loading, empty, validation, permission-denied, conflict, and failure states.
- Form dirty-state warning, server error association, and safe retry for transient errors.
- Bulk changes need a count, preview, explicit confirmation, and an audit record.
- Destructive/irreversible operations should prefer archive/deactivate with dependency preview; hard-delete rules are defined by data retention policy.
- Admin UI localization supports at least the selected staff language and must not accidentally change customer content locale.

## Server action and API contract

Every write validates input, resolves a current session, checks permission and resource scope, re-reads current state, enforces transition/integrity rules transactionally, writes activity/outbox records as needed, and returns a safe typed result. Do not pass broad Prisma records or secrets into Client Components. Use Route Handlers only when an HTTP contract, provider callback, or upload signing boundary requires one.

## Decisions to approve

Role names/matrix, staff MFA/login, staff invitation/approval, bulk import/export, product review/publish permissions, stock adjustment approval threshold, order status model, support notes/PII visibility, reporting definitions, and content scheduling policy.
