# Development Roadmap

**Status:** Proposed sequence matching the requested ten phases. Phase completion means reviewable acceptance criteria are met in an isolated environment; it does not authorize production deployment. Dependencies and detailed tests must be refined after business decisions.

## Phase 1: Project foundation and architecture

- **Objectives:** Establish a separate repository, supported stack, module boundaries, environments, UX foundations, and operational baseline.
- **Features:** Repository instructions/README, design tokens and accessible shell, lint/type/build automation, CI, structured logging, configuration validation, health/readiness, environment separation, backup/restore and migration runbooks.
- **Database changes:** Create initial migration framework and only foundational Locale, User/identity, Role/Permission, and audit/outbox primitives once approved. No production schema change without review.
- **Dependencies:** Brand/product scope, hosting/database choice, auth decision, locale default, staff roles, expected traffic and recovery goals.
- **Security:** Secret scanning, least-privilege database roles, no production data in dev, secure headers, dependency checks, environment isolation, documented migration approvals.
- **Testing:** CI smoke checks, schema validation, configuration failure tests, unit test harness, isolated test database and migration replay.
- **Completion criteria:** Fresh setup documented; CI passes; environment contracts and operational ownership are approved; migration can be replayed in a disposable DB; no implementation assumptions are hidden.

## Phase 2: Authentication and authorization

- **Objectives:** Deliver customer/staff identity lifecycle and authorization boundary before protected commerce functions.
- **Features:** Approved registration/login/recovery/verification, session lifecycle/revocation, staff invite/deactivate, role assignment, permission helpers, account screens.
- **Database changes:** Identity/provider/session/token tables per selected provider; Role, Permission, UserRole, RolePermission; verification/abuse state if required; audit events.
- **Dependencies:** Account identifier and login method, customer verification, MFA/step-up, role matrix, privacy/retention policy.
- **Security:** Durable rate limits at actual auth endpoints, generic recovery responses, secure cookies, owner checks, default-deny permissions, account disable and cross-session revocation.
- **Testing:** Login/recovery abuse, brute-force throttling across app instances, session rotation/revocation, role checks, IDOR, CSRF/origin, disabled account behavior.
- **Completion criteria:** Every protected read/write has a defined permission; customer cannot access another account; staff permissions are test-covered and revocable.

## Phase 3: Admin dashboard foundation

- **Objectives:** Build the admin shell, navigation, forms, tables, activity visibility, and permission-aware patterns.
- **Features:** Dashboard overview scaffold, responsive shell, breadcrumbs, reusable table/filter/form states, audit view, error handling, typed action results.
- **Database changes:** AdminActivityLog and dashboard query indexes/aggregates only as necessary; avoid speculative analytics schema.
- **Dependencies:** Phase 1 design tokens and Phase 2 staff permissions.
- **Security:** Server-side route/action checks, PII masking, no secret fields in generic settings, safe exports.
- **Testing:** Permission-specific navigation and actions, keyboard/screen-reader basics, mobile layouts, failure/empty states, audit event generation.
- **Completion criteria:** A staff member only sees/executes allowed operations; shared admin patterns are documented and verified.

## Phase 4: Product and category management

- **Objectives:** Create a publishable, localized-ready catalog with sellable variants and safe product media.
- **Features:** Category hierarchy, product/variant CRUD, SKU uniqueness, images, draft/publish/archive, SEO fields, preview, facets/specifications.
- **Database changes:** Category, CategoryTranslation, Product, ProductTranslation, ProductCategory, ProductVariant, ProductImage, typed attributes if approved.
- **Dependencies:** Product domain, attributes, variants, price/tax units, media provider, initial locale, content review policy.
- **Security:** Permissioned publication, schema bounds, slug collision checks, constrained signed upload, HTML/XSS-safe content, immutable order history policy.
- **Testing:** SKU/slug constraints, category cycle prevention, media ownership/type/size, publish validation, search/filter query correctness, translation fallback.
- **Completion criteria:** Staff can create/edit/preview/publish products without trusting browser fields; only published content is publicly addressable.

## Phase 5: Multilingual infrastructure

- **Objectives:** Implement locale routing, message catalogs, translation records, review/publish workflow, formatting, and SEO alternates.
- **Features:** Language selector, localized routes/slugs, translation progress/review, date/number/currency formatting, missing translation behavior, language metadata.
- **Database changes:** Locale and translation workflow metadata; add locale FKs/unique constraints/indexes to localized entities.
- **Dependencies:** Default/launch locales, fallback policy, native reviewers, machine-translation policy, URL policy.
- **Security:** Prevent draft translation leakage, validate imported translation files, safe text/rich-content rendering, protect admin translation permissions.
- **Testing:** All enabled script glyphs, route switch, missing/stale content, `hreflang` and canonical metadata, search per locale, longer strings, email locale, formatting.
- **Completion criteria:** A new locale can be enabled by configuration/content without schema redesign; public pages expose only reviewed/published content per policy.

## Phase 6: Customer-facing storefront

- **Objectives:** Deliver indexable, responsive home/category/product/search experiences.
- **Features:** Header, home merchandising, listing/filter/sort, product detail/variant selection, search, SEO metadata, accessible empty/loading/error states.
- **Database changes:** Catalog indexes tuned from measured query shapes; optional search projection/index if required.
- **Dependencies:** Product content/images, taxonomy/facets, brand, localization and SEO policies.
- **Security:** Query validation, published/serviceable filters, output escaping, safe structured data, abuse limits, no admin fields leaked.
- **Testing:** SEO route/rendering, locale pages, filter/sort bounds, accessibility, mobile/responsive, performance budgets, image loading and broken assets.
- **Completion criteria:** Customers can find published products in approved locales on mobile and desktop; search and filters return only eligible catalog items.

## Phase 7: Cart and checkout without online payment

- **Objectives:** Let customers build an order request and submit it without a payment gateway.
- **Features:** Cart persistence per approved guest/account policy, address entry/selection, serviceability, final review, configurable offline/COD choices only if approved, order confirmation.
- **Database changes:** Cart, CartItem, Address, Order, OrderItem snapshots, IdempotencyRecord, OrderStatusHistory, PaymentMethod configuration, optional empty/future-compatible PaymentRecord table only if justified.
- **Dependencies:** Tax/pricing/shipping rules, cart authentication policy, order acceptance/payment method, inventory reservation timing, cancellation rules.
- **Security:** Ignore client totals; reprice/recheck stock; owner check; address ownership; idempotency; atomic order/stock reservation; accurate unpaid/payment wording.
- **Testing:** Tampered prices, stale inventory, parallel order race, duplicate submission, address IDOR, quantity limits, invalid methods, cart price change, locale consistency.
- **Completion criteria:** A valid order can be created exactly once with authoritative snapshots and a clear non-payment state; invalid/unavailable orders fail safely.

## Phase 8: Order management and notifications

- **Objectives:** Operate submitted orders with reliable status history and customer communication.
- **Features:** Admin order queue/details/transitions, customer order history, cancellation workflow, support notes, localized email/SMS events, notification retries.
- **Database changes:** Full status history, outbox events/delivery attempts, fulfillment tracking only after carrier decision, payment records only if reconciliation needs them.
- **Dependencies:** Order state machine, notification vendors/templates, operations SLA, cancel/refund/returns policy.
- **Security:** Permissioned transitions and PII, safe logs, idempotent worker, delivery/provider secrets, fraud/abuse controls.
- **Testing:** Allowed/forbidden transitions, notification retry and duplicate handling, privacy masking, customer ownership, cancel/restock transaction behavior.
- **Completion criteria:** Staff can process orders with auditable state; customer receives accurate localized messages; provider failure does not lose committed orders.

## Phase 9: SEO, performance, security, and testing

- **Objectives:** Harden all flows and prove production quality against agreed budgets.
- **Features:** Sitemap/hreflang, structured data, cache strategy, observability dashboards, abuse controls, accessibility and performance pass.
- **Database changes:** Query indexes from profiling, retention/cleanup job tables if required, backup/restore configuration outside schema.
- **Dependencies:** Launch content/locales, traffic estimates, support and incident owners, retention approval.
- **Security:** Threat review, dependency/secret scans, CSP tuning, access review, upload review, privacy assessment with appropriate advisers.
- **Testing:** Unit/integration/e2e, load/concurrency on isolated data, backup restore drill, accessibility audit, translation review, incident simulation.
- **Completion criteria:** Agreed SLO/performance/accessibility criteria pass; critical findings closed or formally accepted; restore/recovery demonstrated; no live payment claim is possible in no-gateway phase.

## Phase 10: Production deployment

- **Objectives:** Deploy with observable, reversible operations and trained owners.
- **Features:** Production environments, DNS/TLS, secrets, migration release, job worker, provider configuration, support/admin runbooks, launch monitoring.
- **Database changes:** Apply reviewed migrations with tested rollback/forward-fix plan, production backup and restore point; no destructive data rewrite without explicit review.
- **Dependencies:** Hosting, database region/plan, domain, traffic, provider accounts, business/legal approvals, launch catalog, support staffing.
- **Security:** Least privilege, MFA, production data access review, secret rotation, WAF/rate limits, incident response, data retention and deletion routines.
- **Testing:** Staging acceptance, smoke/rollback, order and notification tests using sandbox/test providers, monitoring alert tests, capacity and restore checks.
- **Completion criteria:** Named owners approve launch; deployment/migration and recovery steps are rehearsed; monitoring and support escalation work; customer-facing terms and enabled payment methods match actual operations.

## Critical path and approval gates

Phases 1 and 2 establish safe foundations. Phase 4/5 can partially overlap once the product model and localization policy are decided. Phase 6 depends on publishable catalog and locale routing. Phase 7 is blocked on pricing/tax/shipping, stock reservation, account/guest-cart, and payment-method decisions. Phase 8 depends on an approved order state machine. Phase 10 must not begin until restore, security, operations, and business readiness gates pass.

No phase authorizes installing dependencies, creating a new application, running migrations, connecting to a database, or deploying. Those actions begin only after explicit approval of the planning and the separate-codebase target.
