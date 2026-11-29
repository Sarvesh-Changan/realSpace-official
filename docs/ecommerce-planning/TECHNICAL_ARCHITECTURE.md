# Proposed Technical Architecture

**Status:** Planning proposal for a new codebase. Existing audit documents are the engineering baseline; they are not a requirement to reproduce every implementation choice. No application code, dependency, database, or deployment was changed.

## Existing audit: retain, adapt, replace

| Existing pattern/technology | Recommendation for new project | Reason |
|---|---|---|
| Next.js App Router, React Server Components, TypeScript strict mode | Retain as the proposed web application foundation, subject to version compatibility review at implementation time | Supports server-rendered catalog pages and clear client/server boundaries. Use current installed-version documentation rather than training assumptions. |
| Tailwind design tokens, shared UI primitives, responsive utilities | Retain the token/component approach; establish one design system for the new brand | Useful conventions; do not copy the old REALSPACE or RERA palette. |
| Feature-local server actions, Zod validation, Prisma writes | Adapt into feature/domain boundaries with shared schemas and server-side authorization | Retain the simplicity of a modular monolith while reducing duplicated mutation policy. Use Route Handlers for webhooks and stable external contracts. |
| PostgreSQL and Prisma ORM | Retain as the proposed relational database and ORM | Orders, stock, roles, localized catalog, and audit events need relational integrity and transactions. Version and driver adapter must be selected together. |
| Direct Prisma calls from route files | Replace with application/domain services for order, pricing, inventory, authorization, and localization | Critical invariants need a single authoritative path. Read-only page queries may remain close to route loaders where clear. |
| NextAuth v4 Credentials with JWT-only session behavior | Do not copy verbatim. Select an auth solution that supports the approved login modes, revocation, staff roles, credential throttling at the real verification boundary, and session lifecycle. | The audit found a separately callable credential path bypassing a custom login limiter and no cross-client JWT revocation. Auth.js docs currently describe the v5/beta line and warn that Credentials requires the application to own password storage, reset, and throttling. Evaluate compatibility and provider lifecycle before selection. |
| Admin session-presence checks | Replace with central authorization helpers plus resource/ownership checks in every server mutation and protected read | Commerce requires customer ownership and least-privilege staff roles. Layout guards alone do not authorize actions. |
| In-memory Map rate limiter | Replace with a shared durable/distributed limiter or trusted edge/WAF control, with a shared application check for sensitive flows | Process-local counters reset and do not coordinate across instances. |
| Cloudinary direct signed upload | Retain only if provider is approved; enforce server-side signed type/size/folder policy, owner association, and media lifecycle | The audit found returned client rules not fully bound by the signature. Product media is public-facing and must be constrained. |
| Synchronous Nodemailer calls | Adapt to provider abstraction plus durable outbox/queue and retries | Order creation must not depend on SMTP latency or availability. Keep secrets server-side and localize transactional messages. |
| Console logging and route-specific errors | Replace with structured, redacted logs, correlation/request IDs, audit events, health metrics, and alerts | Order, stock, and customer support require traceability and privacy controls. |
| Historical docs/manual QA workflow | Retain version-aware agent instructions; add CI checks, automated domain tests, security checks, and release/database runbooks | Existing audit found no repository CI/test runner. For commerce, human prose alone is insufficient for invariant protection. |

## Proposed system shape

Use a **modular monolith** initially: one Next.js application, one PostgreSQL database, and clearly separated feature modules. Do not split microservices before traffic, team ownership, or reliability needs justify the operational cost.

```text
Shopper/Admin browser
        |
        v
Next.js App Router
  - localized public pages (RSC/SEO)
  - customer account and admin UI
  - Server Actions for first-party form mutations
  - Route Handlers for webhooks/external endpoints
        |
        v
Application/domain services
  - authz and ownership
  - catalog and localized content
  - cart and price calculation
  - inventory reservation/ledger
  - order state transitions
  - payment-method policy (no gateway in phase 1)
        |
        +------ PostgreSQL via Prisma
        +------ object/media storage via constrained upload service
        +------ durable outbox -> email/SMS provider
        +------ optional search index (only if PostgreSQL search is insufficient)
```

The service boundary is logical, not an extra network hop. Domain services own transaction boundaries and write invariants. Route files render and adapt inputs/outputs; components do not make authoritative price, stock, role, or order decisions.

## Proposed stack

- **Web:** Next.js App Router, React, TypeScript strict mode. Pin currently supported mutually compatible versions when implementation begins; read the new project's installed Next docs as required by the repository guidance.
- **UI:** Tailwind CSS with named design tokens, accessible component primitives, responsive layouts, keyboard/focus states, and reduced-motion behavior.
- **Validation:** Zod (or the selected maintained schema library) at all trust boundaries. Derive TypeScript types from schemas where practical.
- **Database:** PostgreSQL with Prisma ORM. Keep schema, migrations, and generated client aligned to the selected Prisma major and driver adapter.
- **Authentication:** Provider/library undecided pending login policy. Required application contract: typed session identity, revocable session lifecycle, server-side authorization, database-backed user/account state, and centralized credential throttling if passwords are enabled.
- **Media:** Managed object storage/CDN selected before implementation; private originals where needed, public optimized product renditions, signed upload constraints, and orphan cleanup.
- **Search:** Start with PostgreSQL indexes and locale-aware catalog queries if relevance/scale needs are met; abstract search behind a service so a dedicated engine can be added. Select based on Indic-language analyzers, typo tolerance, synonyms, filters, and operations cost.
- **Email/notifications:** Provider adapter with transactional outbox, retry state, templates per locale, and no synchronous dependency in order commit.
- **Hosting:** Managed Next.js-compatible hosting plus managed PostgreSQL is a candidate, not an approved vendor. Validate region, privacy, runtime, connection limits, backups, observability, and cost.

## Request and mutation flow

1. A localized route resolves an enabled locale and loads translated catalog content server-side.
2. Search/filter selections are represented in a canonical URL where possible, with validated query parameters.
3. A client may submit product IDs, variant IDs, and quantities. The server re-fetches current prices, published status, serviceability, and inventory.
4. Cart/checkout application services calculate totals using integer minor units and approved tax/shipping rules. Browser-provided totals are ignored.
5. Order creation uses a database transaction and an idempotency key. It writes order/item/address snapshots, status history, inventory reservation/ledger entries, and an outbox event according to the approved stock policy.
6. Notifications are delivered asynchronously. Failure is retried and recorded without rolling back a committed order.
7. A future payment adapter creates distinct payment attempts linked to the order and accepts only authenticated/idempotent provider callbacks. It does not own catalog, stock, or order state.

## Data and transaction boundaries

- Use foreign keys, unique constraints, check constraints where supported, explicit nullable semantics, and indexes matched to known queries.
- Store monetary values as integer minor units in the chosen currency; retain currency and immutable monetary/tax/shipping snapshots on orders and order items. Do not use binary floating point for totals.
- Use a `StockMovement` ledger as the audit record. A current balance may be maintained for efficient reads, but changes must be applied atomically and traceable to a reason/source.
- Use conditional atomic updates or row locks/appropriate isolation for reservation and decrement; reject if available stock is insufficient. Define retry behavior for serialization/deadlock conflicts.
- Keep external provider calls outside long-running database transactions. Use an outbox to bridge commit and delivery.
- Store normalized identifier fields (such as normalized email/phone) only where needed for lookup; decide uniqueness and verification policy with the business.
- Use translation records keyed by entity and locale. Missing translations follow the approved fallback rule; never expose unpublished draft translations.

## Search and multilingual behavior

Use a locale-prefixed route contract such as `/{locale}/products/{localizedSlug}` and `/{locale}/categories/{localizedSlug}`. `next-intl` is a candidate because its official documentation covers App Router localized rendering, routing, dates, and number formatting. UI labels live in version-controlled message catalogs; merchandise copy and SEO content live in the database as translation records managed by the admin workflow.

Search must query only published, serviceable items and use the active locale's title/description plus approved synonyms. Initially benchmark PostgreSQL text and trigram strategies with real Hindi/Indic queries; do not promise equivalent stemming/transliteration across all scripts without tests. Dedicated search selection is deferred until catalog size, search quality, and operations budget are known.

## Security and operations

See [AUTHENTICATION_AND_SECURITY.md](AUTHENTICATION_AND_SECURITY.md). Core controls include server-side RBAC/ownership on every action and handler, schema validation, CSRF/origin protections, durable rate limiting, signed upload enforcement, price recomputation, inventory invariants, audit events, PII minimization/redaction, and separate secrets by environment.

Production readiness also requires a supported migration rollout, automated backups and restore drills, least-privilege database accounts, connection-pool sizing, request/error/queue monitoring, provider retry and dead-letter handling, incident runbooks, and availability/recovery targets. The old audit did not verify hosting configuration or backups; no hosting assumptions are carried forward as facts.

## External references

- [Next.js internationalization guide](https://nextjs.org/docs/app/guides/internationalization)
- [next-intl App Router setup and capabilities](https://next-intl.dev/docs/getting-started)
- [Auth.js getting started](https://authjs.dev/getting-started) and [Credentials provider limitations](https://authjs.dev/getting-started/providers/credentials)
- [Prisma transactions](https://www.prisma.io/docs/orm/fundamentals/transactions)

The Auth.js documentation describes the current docs as `next-auth@5.0.0-beta` and leaves password storage, reset, and throttling to the application for Credentials. Recheck library status and adapter compatibility when implementation is approved. No package installation or compatibility testing was done for this plan.
