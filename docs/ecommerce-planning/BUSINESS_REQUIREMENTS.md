# All-India Multilingual E-commerce Platform: Business Requirements

**Status:** Planning draft. This document records the supplied brief, separates recommendations from approved requirements, and lists decisions that need business approval. It does not authorize implementation.

## Product intent

Create a new, separate e-commerce codebase for customers throughout India. The initial store will list and sell products across multiple categories, support product discovery, customer accounts, order placement without online payment processing, order history, and an administrative dashboard for catalog, inventory, and order operations.

The product category, brand, legal entity, sourcing model, fulfillment model, and launch region within India have not been specified. The architecture must not hard-code a food-only assumption based on the reference site.

## Supplied requirements

| Area | Requirement from brief | Planning interpretation |
|---|---|---|
| Reach | Customers throughout India | Support Indian addresses and pin codes; shipping coverage and serviceability rules require business input. |
| Catalog | Categories, subcategories, products, variants, images | Admin-managed catalog with localized content and variant-level SKU/price/stock where applicable. Actual product attributes remain category-dependent. |
| Discovery | Search and filtering | Search by localized text; filters depend on approved product attributes. |
| Accounts | Customer registration/login and order history | Authenticated customer ownership checks; guest checkout/cart policy is unresolved. |
| Ordering | Place orders and store them securely | Server-authoritative order creation, immutable line/price/address snapshots, explicit status history. |
| Payments | No online gateway in Phase 1 | Keep payment method/collection state separate from order lifecycle. Do not mark unpaid orders as paid. |
| Payment choice | COD only if approved | Configure supported methods and instructions; COD is a decision, not an assumed default. |
| Languages | English, Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam, Punjabi | Design locale and translation model for extension; launch subset is to be approved. |
| Admin | Dashboard, products, inventory, orders, and other listed modules | Role-protected admin interface with auditable mutations. |
| Quality | Responsive and SEO-friendly | Localized, crawlable catalog routes, accessible mobile-first interactions, performance budgets to be set. |

## Personas and core journeys

### Shopper

1. Opens the storefront in a chosen language, or uses the default locale.
2. Browses categories, searches, filters, and opens product details.
3. Selects an available product variant and quantity; sees current price and stock/shipping messages.
4. Adds items to a cart, provides or selects a delivery address, reviews the final server-calculated order summary, and submits.
5. Receives an order reference and confirmation; can view order status and history after signing in.

Whether sign-in is required before carting or only before placing an order is unresolved. Guest cart support and guest checkout are not assumed.

### Administrator and operations staff

Staff sign in, see only permitted dashboard modules, maintain localized products/categories, update stock through auditable stock adjustments, and process orders using explicit status transitions. The business must decide whether catalog, support, fulfillment, inventory, finance, translation, and security duties are held by separate staff roles.

## Phase 1 commercial boundary

- The platform records orders and an explicit selected payment/collection method, if enabled.
- No payment gateway, card capture, wallet, UPI intent, payment settlement, refund processing, or payment webhook is included in Phase 1.
- A future payment integration must create independent payment attempts/records linked to orders; payment state must not be inferred from order status.
- COD may be enabled only after the business approves eligibility, address/pin-code rules, confirmation process, cancellation/return treatment, and operational handling of failed delivery or refusal.
- An alternative is “order request / confirmation pending” with payment instructions determined by staff later. This reduces upfront payment integration but creates manual work and unclear customer expectations unless the flow is explicit.
- A third option is to display a configurable set of offline methods/instructions (for example, bank transfer) without automated verification. This requires reconciliation ownership and an unpaid/pending state.

## Business decisions requiring approval

| Decision | Options / impact |
|---|---|
| Product domain and catalog shape | Confirm product categories, regulated/special handling attributes, units, variants, bundles, expiry/lot/serial tracking, and image requirements. These drive the model and filters. |
| Brand and design direction | Approve name, logo, tone, palette, imagery rights, and whether the reference's food-export visual style fits the actual merchandise. |
| Launch languages | Choose the launch set from the ten named languages; nominate translation reviewers and publish rules for incomplete translations. |
| Default locale and route behavior | Choose English or another default, locale detection behavior, and whether users may override it persistently. |
| Price/tax display | Confirm INR-only pricing, whether prices are tax-inclusive, GST/product tax rules, invoice requirements, and rounding policy with the business's tax adviser. No tax treatment is assumed here. |
| Shipping | Define carriers/fulfillment, serviceable pin codes, delivery fee rules, free-shipping thresholds, delivery estimates, tracking, and remote-area behavior. |
| Payment at launch | Choose no payment collection, COD, manual/offline payment, or a permitted combination. Define order acceptance and payment wording. |
| Customer account policy | Decide required fields, email/phone verification, password versus OTP/passkey/social sign-in, guest cart, and guest checkout. |
| Inventory | Decide whether stock is tracked per variant, when stock is reserved/decremented, reservation expiry, backorders, low-stock alerting, and cancellation/restock policy. |
| Order operations | Define statuses, who may transition them, confirmation SLA, cancellation window, returns/refunds, and support escalation. |
| Privacy and retention | Approve collection minimization, retention/deletion, customer export, access logging, and vendor data handling for email/SMS/media services. |
| Reports | Confirm operational and financial reports, export formats, and which roles may access personally identifiable data. |
| Scale and hosting | Set expected catalog size, traffic, regions, uptime, recovery objectives, budget, and hosting preference. |

## Acceptance outcomes

The planning is ready to enter foundation implementation only after the blocking decisions above are resolved or explicitly deferred with a safe default. At product launch, a shopper must never be shown a successful payment when none occurred; a cart total submitted by the browser must never be trusted; and a customer must not be able to view or alter another customer's order.

## Reference boundary

Pisum Foods' public site is used only as a visual/content-structure reference. Its observed homepage uses a prominent introductory hero, popular-product links, value propositions, product-range category tiles, testimonials, an India-market section, client logos, enquiry forms, and a multi-column footer. Its product-range and category pages expose category/product discovery and enquiry-oriented content. These observations do not imply that the new business sells food or that the reference offers the target store's retail cart, checkout, or payment behavior. See [UI_UX_DESIGN_SPECIFICATION.md](UI_UX_DESIGN_SPECIFICATION.md).

Sources inspected: [Pisum Foods homepage](https://pisumfoods.com/), [product range](https://pisumfoods.com/product-range), [grains and cereal category](https://pisumfoods.com/grains-and-cereal), and [puffed rice detail page](https://pisumfoods.com/pulses/puffed-rice). Page content was inspected through public web text extraction; exact visual measurements and interactive mobile behavior were not independently measured.
