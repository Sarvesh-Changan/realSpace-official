# Project Architecture Audit

**Scope:** Static inspection of the repository as it exists on 2026-11-28. No database, deployment, or external service was contacted. “Verified” means visible in code/configuration; it does not mean runtime behavior was exercised.

## Executive summary

This is one Next.js App Router application combining a public interior-design marketing site, an admin CMS, and an RERA-oriented property advisory site. It uses React Server Components for most route rendering, Client Components for interactive forms and galleries, server actions for most mutations, Prisma 7 with PostgreSQL through the pg driver adapter, NextAuth v4 credentials for admin authentication, Cloudinary for media, and SMTP integrations for email. There is no separate backend service.

The repository contains several generations of product: the original REALSPACE site, an Arnav-branded reference/CMS, and the newer RERA module. The schema and route tree are broad. Older architecture documents describe intended earlier designs and are not a reliable inventory of the current implementation without checking code.

## Stack

Declared direct versions in package.json:

| Area | Package/version |
|---|---|
| Framework | Next.js 16.3.0 |
| UI/runtime | React and React DOM 19.2.8 |
| Language | TypeScript ^5, strict mode |
| Styling | Tailwind CSS ^4 |
| ORM | Prisma CLI/client ^7.10.0 |
| Database driver | pg ^8.23.0 and @prisma/adapter-pg ^7.10.0 |
| Authentication | next-auth ^4.24.15 |
| Validation/forms | Zod ^4.4.3, React Hook Form ^7.84.0, resolver ^5.7.1 |
| Media | cloudinary ^2.10.0 and next-cloudinary ^6.18.7 |
| Email | Nodemailer ^7.0.13 |
| Other UI | Framer Motion, Lucide, clsx, tailwind-merge |

The package lock is committed. These are manifest declarations, not runtime verification. The root includes app, components, hooks, lib, types, prisma, scripts, public, doc, docs, _reference, and local agent-instruction folders. .gitignore excludes dependencies, Next build output, environment files except .env.example, and downloaded reference artifacts.

## Folder responsibilities

| Path | Observed role |
|---|---|
| app/(public)/ | Main REALSPACE public routes: home, about, projects, properties, services, gallery, testimonials, FAQ, contact, quote, locality pages |
| app/admin/ | Admin login, dashboard, CRUD, settings, media/content editing, leads, RERA admin modules |
| app/rera/ | Public RERA property-advisory site and enquiry flows |
| app/arnav/ | Separate Arnav-branded/reference route segment |
| app/api/ | NextAuth, Cloudinary signing, RERA phone callbacks, and placeholder quote/contact/admin handlers |
| components/ui/ | Shared visual primitives and image/motion helpers |
| components/admin/, components/layout/, components/rera/ | Shared shells and site-specific components |
| lib/ | Prisma client, auth, email, WhatsApp, Cloudinary URL helpers, rate limiter, SEO/content helpers, RERA services |
| prisma/schema.prisma and prisma/migrations/ | Data schema and 34 timestamped migration directories |
| scripts/ | Admin creation and manual seed/reference scripts |

## Request and data flow

Browser page request → Next.js App Router → server route component → Prisma client/pg adapter → PostgreSQL.

Browser Server Action POST → route-local action → authentication/validation → Prisma and optional provider → revalidatePath → updated server-rendered view.

Browser admin upload → authenticated /api/cloudinary/sign → signed Cloudinary request → direct browser upload → URL/public ID saved through admin action.

The public REALSPACE contact and quote forms call actions in app/(public)/contact/actions.ts and app/(public)/quote/actions.ts. They validate data, apply a local in-process rate limit, persist lead data through Prisma, and attempt email notifications. Quote submission calculates an estimate from database ComponentPricing records and consumes an email OTP in the same transaction as lead creation. The API route files app/api/contact/route.ts and app/api/quote/route.ts currently return placeholder JSON; they do not implement these workflows.

RERA enquiry submission is implemented separately in app/rera/actions.ts. It applies a honeypot and in-memory IP limit, validates with Zod, requires dual phone/email verification for selected sources, creates ReraEnquiry, then attempts email and WhatsApp notifications. The phone callback exchanges a provider access token server-to-server in app/api/rera/verification/phone/callback/handler.ts.

Admin CRUD mostly uses route-local actions.ts files. These commonly check auth(), validate, mutate Prisma/Cloudinary, and revalidate paths. Client components call actions directly or use fetch for Cloudinary uploads.

## Routing, rendering, and state

App Router route groups use parentheses, so (public) does not appear in URLs. app/layout.tsx provides fonts and base metadata. Public and RERA layouts provide separate shells. Most pages are server rendered and query Prisma directly; interactive filters, galleries, forms, modals, calculators, and admin editors use Client Components. Examples include app/(public)/projects/_components/ProjectFilterGrid.tsx, app/(public)/gallery/_components/GalleryClient.tsx, components/rera/ConsultationModal.tsx, and admin feature _components directories.

proxy.ts adds the current pathname to a request header; it does not authenticate. app/admin/layout.tsx allows /admin/login and otherwise checks a server session before rendering the admin shell. The UI has an inactivity tracker, but actual session lifetime is governed by the JWT max age.

There is no general client state library. State is mostly local React state, React Hook Form, URL/query parameters, and server-loaded data. No general service/repository framework exists; Prisma calls often live in route files and actions.

## Database architecture

The Prisma datasource is PostgreSQL. lib/prisma.ts constructs a pg.Pool, wraps it in PrismaPg, and creates a Prisma client. A global singleton is reused outside production to reduce development hot-reload connection churn. prisma.config.ts loads dotenv and provides a datasource URL. Both paths rewrite certain sslmode settings to verify-full.

Models cover marketing/CMS entities (projects, images, services, testimonials, FAQs, certifications, offers, gallery, events, settings, website pages/media), quote pricing and leads, admin users, and RERA settings, properties, sections, media, enquiries, verification challenges, and durable verification rate-limit rows. Relations use cascade deletion for some child media/sections and SetNull for category/enquiry links. Flexible page content and form details use JSON; several media collections use arrays.

Migration history starts with 20260808103635_init and continues through 20261127130000. There are 34 migration directories. One contains an extra rera-only.sql file beside migration.sql; Prisma conventionally applies migration.sql, so the extra appears to be a manual/alternate artifact. Two migrations share timestamp prefix 20261127090000; lexical suffix determines their sort order. No database connection or migration status query was made.

The schema uses relational constraints for ownership and dependent records where modeled, with indexes on selected lookup and relation fields. Lead and enquiry records hold direct contact information. Flexible JSON fields and string arrays reduce schema friction for CMS content, but make shape validation and data evolution application responsibilities. The repository does not document production backup schedules, restore drills, retention periods, or database role/grant policy; these are operational unknowns, not evidence that no external controls exist.

## User interface and design system

The product has three visible surfaces: the REALSPACE public marketing site, its authenticated admin CMS, and the RERA property-advisory experience. The Arnav route segment and related content tables reflect an additional branded/reference surface. Public pages include project/property discovery, services, gallery, testimonials, FAQs, contact and quote flows. RERA has its own property discovery, service information, consultation/enquiry forms, and verification steps. The admin surface provides content/settings management and lead/RERA operations.

Tailwind utilities are the main layout and styling mechanism. app/globals.css imports Tailwind 4; tailwind.config.ts retains project tokens for brand colors, fonts, spacing, and content widths. Shared primitives include Button, Badge, Card, SectionHeading, ScrollReveal, and OptimizedImage. The primary brand system uses dark red/yellow accents and Josefin Sans/Lato; RERA has separate navy/blue styling and compatibility remapping. Some route styles use scoped CSS or literal utility colors, so token adoption is not uniform. Responsive layouts are expressed through utility breakpoints, without a documented single breakpoint contract.

Interaction patterns combine server-rendered page data with client-side filters, galleries, modal forms, calculators, and admin editors. React Hook Form and Zod are used together in some forms; others use local React state, FormData, and bespoke validation. Framer Motion and CSS animations provide transitions. Reduced-motion handling exists in selected shared behavior, but no project-wide accessibility rule or automated accessibility checker was found. Metadata, sitemap, robots, and structured data are present, while route-specific metadata and loading/error conventions vary.

## Admin and content-management flows

The admin login page is a client form backed by a Server Action and NextAuth credential sign-in. Once authenticated, app/admin/layout.tsx supplies the protected shell. Feature routes colocate server actions and client editors. Typical write flow is: submit form, validate server-side, check session, mutate Prisma, optionally update or delete Cloudinary media, then revalidate affected paths. Actions generally return serializable success/error results for the client UI.

This structure keeps feature code close to its route and avoids an additional REST API layer for most CMS mutations. It also means conventions are repeated across feature folders: validation shape, error handling, authorization helpers, revalidation targets, and external cleanup vary. Cloudinary cleanup may not be atomic with database changes. Admin authorization is currently session-presence based; the schema has no role/permission or disabled-account model. See AUTHENTICATION_AND_AUTHORIZATION.md for the exact login/reset and action boundary review.

## Environment and external services

Names present in the sample environment documentation include DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_API_KEY, RESEND_TO_EMAIL, GMAIL_USER, GMAIL_APP_PASSWORD, REALSPACE_SMTP_HOST, REALSPACE_SMTP_PORT, PHONE_EMAIL_CLIENT_ID, and OTP_SECRET. Code also references REALSPACE_SMTP_USER, REALSPACE_SMTP_APP_PASSWORD, WHATSAPP_CLOUD_API_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_API_VERSION, WHATSAPP_TEMPLATE_NAME, WHATSAPP_TEMPLATE_LANGUAGE, and NEXT_PUBLIC_SITE_URL. These names were inventoried without reading any environment values. The sample does not function as a complete, validated environment contract.

External integrations are server mediated except media bytes: Cloudinary signs direct browser uploads; Nodemailer sends SMTP email; Meta Graph API delivers WhatsApp notifications; Phone.Email supports RERA phone verification; PostgreSQL is accessed through Prisma and pg. The code does not establish vendor retention, availability guarantees, production network policy, or account configuration. No analytics integration was identified in the inspected application source.

## Build, deployment, and operational visibility

The package scripts provide local development, production build/start, lint, and admin creation. The build script generates the Prisma client before invoking Next.js. A Prisma seed command is configured, with additional manual seed/reference scripts in the tree. Repository searches found no CI workflow or deployment manifest. That supports only the claim that such configuration was not found in this repository; hosting-side settings remain unknown.

The application has no central structured logger or common request ID/error taxonomy. Actions use console logging and route-specific error handling. Database readiness, migration rollout, scheduled cleanup, provider retries, backups, and alerting are not described as operational procedures. Before this codebase is used as the foundation for a commerce product, define those operational contracts alongside the architecture and the commerce-specific gaps in ECOMMERCE_REUSABILITY_ANALYSIS.md.

## Authentication and integrations

Admin credentials are implemented in lib/auth.ts and app/api/auth/[...nextauth]/route.ts. Passwords are checked with bcryptjs; sessions use JWT with an eight-hour maximum age and an HTTP-only, SameSite=Lax cookie marked secure in production. There is one AdminUser model and no public signup route found. No role field exists.

Cloudinary direct uploads are signed by app/api/cloudinary/sign/route.ts. Email uses Nodemailer SMTP in lib/email.ts. RERA WhatsApp notifications call the Meta Graph API in lib/whatsapp.ts. Phone.Email is used for RERA phone verification. Environment variable names were inspected without reading values. .env.example documents only part of the names used by the application.

## Error handling, configuration, tests

Actions commonly return success/error objects, catch failures, log to console, and call revalidatePath after writes. There is no central structured logger or common error taxonomy. Generic user errors coexist with raw exception logging in some paths. Loading/error UI is implemented locally and not uniformly through route-segment loading.tsx/error.tsx.

Scripts in package.json: dev, build (Prisma generate then Next build), start, lint, create-admin. Prisma seed is configured as tsx prisma/seed.ts; separate seed scripts also exist. A QA checklist is present. No test runner or CI workflow was found in the repository search. This audit ran no build, lint, tests, scripts, database commands, or seeds.

## Documentation status

README.md remains largely the create-next-app starter README. doc/ARCHITECTURE.md, doc/SECURITY.md, doc/DATABASE.md, and doc/CODING_STANDARDS.md describe a Next.js 15-era intended design that differs from current code in routes and controls. Other PRD/design/RERA documents provide product context. Treat them as historical intent and verify claims against source.

## Confidence

| Finding | Confidence |
|---|---|
| App Router, server actions, Prisma/PostgreSQL, Cloudinary stack | High: direct manifest/config/source |
| NextAuth credentials and JWT cookies | High: auth config and handler inspected |
| RERA has database-backed verification challenges and rate limits | High: actions/schema inspected; not runtime exercised |
| No CI, external deployment setup, or production backup | Medium/low: repository search only; external configuration is out of scope |
