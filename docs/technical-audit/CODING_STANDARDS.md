# Coding Standards Audit

This document separates observed conventions from recommendations. Recommendations are not claims about the current repository.

## Observed conventions

### Language and naming

- TypeScript is used for application code; strict mode is enabled in tsconfig.json. JavaScript remains in legacy/reference assets and scripts.
- React component files and names are predominantly PascalCase. Route files use Next conventions such as page.tsx, layout.tsx, and route.ts.
- Server mutations are often colocated in feature actions.ts; form schemas often live in schema.ts. Shared helpers live in lib/ and UI primitives in components/ui/.
- Functions, fields, and variables are generally camelCase; Prisma models/types are PascalCase and enum values uppercase.
- The @/* alias maps to the repository root.

### React and Next.js

- App Router is used. Components are server components unless marked "use client"; client directives are used for state, browser APIs, forms, and interaction.
- Route-colocated _components/ folders are common. Shared shell and common UI components live in components/.
- Server route files load data by calling Prisma directly. No general API client or repository abstraction is used.
- Server Actions are the normal write interface. Route handlers serve NextAuth, upload signing, provider callbacks, and several placeholders.
- next/cache revalidatePath is common after CMS writes.
- Forms mix React Hook Form with Zod resolvers (for example admin login) and direct state/FormData patterns. A single validation pattern is not universal.
- next/image and OptimizedImage are used with Cloudinary URL helpers.

### Validation and typing

- Zod is the dominant runtime validator for credentials, admin forms, RERA, media, and quote payloads. Many actions accept unknown and call safeParse.
- z.infer is used, but conventions vary: some actions use inferred schema types, others hand-written input types, and some FormData handlers do manual checks.
- TypeScript strictness is enabled, but any appears at some boundaries (for example the social-links cast in app/(public)/layout.tsx). allowJs and skipLibCheck are enabled.
- Prisma-generated types/enums are used directly; JSON fields are cast at boundaries.

### Styling and visual systems

- Tailwind utilities are the primary styling system. Tailwind 4 is imported in app/globals.css; tailwind.config.ts defines brand colors, spacing, widths, and fonts.
- Some features use scoped styles (app/(public)/reference.css and app/rera/rera.css) and literal utility colors. RERA uses a wrapper that remaps an older palette to navy/blue.
- Responsive rules are usually expressed with Tailwind breakpoints; a single documented breakpoint contract was not found.
- Framer Motion is used in some components. Global CSS has hover scaling and hero entrance animation; reduced-motion handling exists for global hero animations and a hook.
- Shared primitives include Button, Badge, Card, SectionHeading, ScrollReveal, and OptimizedImage.

### Data and mutation patterns

- Prisma models use PascalCase, fields camelCase, IDs commonly use cuid(), and timestamps commonly use createdAt/updatedAt.
- Relations and indexes are declared in prisma/schema.prisma; schema changes are represented by timestamped migration directories.
- Admin actions commonly check auth(), validate with Zod, mutate Prisma, return user-facing errors, and revalidate relevant paths.
- Transactions are used for quote lead plus OTP consumption, CMS page plus section updates, and password reset token plus password updates.
- Cloudinary asset cleanup is best effort and may occur outside the database transaction.

### Errors, accessibility, SEO

- User errors are often generic; console.error/console.warn are the common server logging tools. There is no common structured logger.
- Some forms require image alt text and image components use fallback text. app/layout.tsx sets lang="en".
- Metadata, sitemap, and robots files exist but route-level metadata is not universal despite the older guide requiring it.
- app/(public)/layout.tsx inserts JSON-LD through dangerouslySetInnerHTML, a security-sensitive boundary described in SECURITY_AUDIT.md.
- No dedicated accessibility checker is configured in package.json.

## Written standards versus live implementation

Root AGENTS.md contains the Next.js version warning and requires consulting installed Next docs before code changes. doc/CODING_STANDARDS.md adds commit-before-edit, no agent file deletion, build after each coherent section, reviewable diffs, visible dependency changes, reviewed migrations, server actions, Zod, Tailwind tokens, metadata, semantic HTML, and manual verification.

Those older standards are useful intentions but not a full description of implementation. Exceptions include placeholder API routes, uneven schema bounds, nonuniform metadata, and lack of centralized logging. Keep observed practice, policy, and future recommendation distinct.

## Recommendations for the new project

1. Keep an architecture decision record for framework, data ownership, auth, payment boundaries, search, media, jobs, and deployment; update it when code changes.
2. Establish feature boundaries for route UI, domain logic, validation, persistence, and provider adapters.
3. Require server-side validation and authorization for every write boundary, including Server Actions and webhooks. Derive input types from schemas and define unknown-field policy.
4. Standardize action results and use structured logs with request IDs and PII redaction.
5. Put authorization in server helpers but call them within every exposed mutation. Add ownership and tenant checks for multi-user data.
6. Make server/client boundaries explicit; mark secret/database modules server-only where useful.
7. Define design tokens, breakpoints, focus styles, and reduced-motion behavior centrally.
8. Establish automated unit, integration, and end-to-end coverage for checkout totals, inventory transitions, payment callbacks, and authorization.
9. Keep price, stock, tax, shipping, and promotion logic server-owned; store immutable order snapshots and idempotency keys.
10. Define migration rollout, backup, restore, and retention practices before production data exists.

Confidence is high for the language, folders, validation, and styling patterns from configuration and representative files. Project-wide claims are medium because this is static inspection of a large repository.
