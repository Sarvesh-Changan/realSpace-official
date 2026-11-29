# E-commerce Reusability Analysis

“Reusable” means a useful pattern or starting point; it does not mean the current implementation is ready for commerce risk or scale.

| Existing Feature/Pattern | Existing Implementation | Reusability | Required Adaptation |
|---|---|---|---|
| App Router and server/client split | Next.js App Router; server loaders query Prisma; client components handle forms, modals, filters, galleries | High | Keep price, inventory, order, and payment decisions on the server; define explicit domain boundaries. |
| Admin authentication | NextAuth credentials, bcrypt, JWT, eight-hour cookie; admin pages and most actions check session | Medium | Add roles, staff lifecycle, durable throttling, revocation/step-up policy, MFA as needed, and throttling at credential verification. |
| Admin dashboard | Shared shell, CRUD pages/actions, server-side page guards | High for UI patterns | Rebuild permissions and navigation for catalog, orders, stock, fulfillment, refunds, support, audit history. |
| Prisma/PostgreSQL | Relational entities, indexes, relations, migrations, JSON for flexible content | High | Model products/variants, stock ledger, carts, orders, immutable total/tax/shipping snapshots, payment attempts/refunds, addresses, shipments, and idempotency. |
| Prisma connection helper | pg.Pool plus PrismaPg adapter; development singleton | Medium/high | Verify pool sizing and limits for host/runtime; define transaction/retry behavior and isolated preview DBs. |
| Server Actions | Feature-local actions use validation, session checks, Prisma, revalidatePath | High as a pattern | Add strict schemas, ownership/role checks, standard outcomes, durable limits, and idempotency. Use route handlers for webhooks/external contracts. |
| Zod | Validation schemas for admin, quote, login, contact, and RERA | High | Centralize domain validation; use currency-safe math and provider signature checks. |
| Cloudinary uploads | Signed direct upload, stored URLs/public IDs, deletion helpers | Medium | Enforce signed format/size/type/folder policy and ownership; handle orphan cleanup and product media lifecycle. |
| Email | Nodemailer SMTP for OTP, customer acknowledgment, admin notice | Medium | Use durable provider/queue, retries, delivery state, localization, consent policy; avoid synchronous order dependency on email. |
| WhatsApp | RERA notification through Meta Graph API | Low/medium | Keep optional; honor consent/template policy; avoid sending full sensitive order/payment details. |
| OTP verification | Email and dual phone/email challenges with expiry and attempt counters | Medium | Separate purpose/audience; use durable limits and callbacks; do not equate contact verification with customer login. |
| In-memory rate limiter | JavaScript Map for public forms/custom login | Low | Replace with distributed/edge control and trusted proxy IP attribution. |
| UI primitives/tokens | Tailwind Button/Card/Badge/image helper, spacing/color tokens, reduced-motion hook | High | Consolidate overlapping visual systems; add accessible product, stock, cart, checkout, and error components. |
| Form handling | React Hook Form/Zod in some flows; local state/FormData in others | High | Standardize one form pattern; server validation remains authoritative. |
| SEO/metadata | Metadata, sitemap, robots, LocalBusiness JSON-LD | Medium/high | Add product/category canonical URLs, pagination, availability/price schema, noindex checkout/account, safe JSON-LD serialization. |
| Migration practice | Timestamped Prisma migrations; docs recommend review before deployment | High | Add CI migration checks, expand/contract policy, backups/restore drills, and controlled release execution. |
| Logging/errors | Generic action errors and console logs | Low/medium | Add structured redacted logs, request IDs, order/payment audit events, alerts, customer-safe error categories. |
| Development workflow | Historical AI rules and manual QA checklist | Medium/high | Synchronize docs with implementation; add CI/tests/security/dependency checks, preview DBs, and payment sandbox gates. |

## Do not copy as-is

- One global admin role is insufficient for customer service, merchandising, fulfillment, finance, and system administration.
- Process-local throttling is not reliable across multiple workers/serverless instances.
- Client-returned upload restrictions are not authoritative security controls.
- Synchronous SMTP is not a durable order-processing queue.
- Lead records are not equivalent to immutable order/payment records. Commerce needs financial and inventory invariants, auditability, idempotency, and recovery.
- The current price calculator is a marketing estimate. A store's payable total must be recomputed server-side from trusted product, promotion, tax, shipping, and inventory data, then frozen in an order snapshot.

Confidence is high that the listed patterns exist based on source inspection. Suitability is an architectural assessment for a separate project, not a claim about deployed scale.
