# AI Development Playbook: Existing Workflow Audit

This document records checked-in instructions and workflow evidence. It distinguishes written expectations from automation found in the repository.

## Repository instructions

Root AGENTS.md warns that the installed Next.js version may differ from model assumptions and requires reading relevant docs under node_modules/next/dist/docs before writing code. It also says to heed deprecations and keep the generated instruction block because next dev restores it. This audit read installed App Router Server/Client Component and Server Action guides; no application source was changed.

doc/CODING_STANDARDS.md describes a more prescriptive agent process: commit clean state before agent changes; agents must not delete files; build after each coherent section; keep changes reviewable; make dependency edits visible; review migrations and never blindly apply production migrations; manually verify critical flows; and use focused commits.

These rules are prose, not enforced by a detected CI pipeline. This audit's audit-only scope allowed documentation files only.

## Available commands

| Command | Purpose |
|---|---|
| npm run dev | Start Next.js development mode |
| npm run build | Prisma generate then Next build |
| npm run start | Start the built Next.js app |
| npm run lint | Run ESLint |
| npm run create-admin | Run scripts/create-admin.ts |

Prisma seed is configured as tsx prisma/seed.ts; manual seed scripts also exist under scripts/. Script presence does not authorize running against an unknown database. Project prose describes local migrate dev and production migrate deploy, but no deploy automation was found.

## Safe work pattern reflected in repository guidance

### Before implementation

1. Read root and relevant feature instructions, installed framework docs, product/design documents, and affected route/action/schema.
2. Check the working tree and feature boundary before editing; preserve unrelated work.
3. Trace user → server → database/provider paths and identify authorization, validation, idempotency, and privacy needs.
4. For ORM work, inspect schema/migrations and determine environment selection without connecting to production.
5. Use the installed framework version's docs rather than assuming older conventions.

### During implementation

1. Scope each change to one reviewable feature.
2. Validate and authorize every server write. Client validation is feedback only.
3. Preserve API behavior and data migration intent deliberately.
4. Treat secrets, PII, payments, uploads, and provider payloads as sensitive; redact logs.
5. Avoid file deletion and hidden dependency changes unless explicitly required.

### Verification and debugging

The older standards call for building after meaningful sections and manually exercising quote/admin flows. docs/QA_CHECKLIST.md and doc/QA_CHECKLIST.md contain manual coverage. The repository scan found no test runner or CI workflow, so verification appears developer-operated, not automated.

For a new commerce project, add tests for cart totals, inventory reservation, order states, payment webhook idempotency, authorization, refunds, and fulfillment. Use isolated test databases and provider sandboxes; do not test against production.

### Git and release process

The older guide recommends small feature commits and review before merge. README.md is still a generic starter README. No GitHub Actions workflow, branch policy, deployment manifest, or PR template was found. External Git and hosting settings are outside repository evidence.

## Database and production safety

Docs say to review migrations and not let an agent apply production migrations unsupervised. The build script generates Prisma client and builds Next; it does not apply migrations. No backup/restore process or production migration job is represented in the checked-in files. A commerce project should define migration ownership, rollout/rollback constraints, backup/restore drills, retention, and incident response before production data exists.

No application tests/build/lint, Prisma commands, seed scripts, destructive operations, or external-service requests were run during this audit.

## AI instruction gaps

- Root AGENTS.md is concise and Next-specific; it does not summarize architecture, auth boundaries, testing, or database safety.
- Detailed agent rules live in doc/CODING_STANDARDS.md, which may not be discovered automatically for all work.
- Existing standards refer to older architecture choices and differ from live code.
- No automated checks were found for secrets, dependencies, migrations, tests, or unsafe deletion.

## Recommended top-level instructions for the new project

Keep a concise AGENTS.md that points to authoritative architecture/security/workflow docs. Require: inspect before editing; never print secrets; never use production data in development/tests; explicitly authorize schema/data operations; validate and authorize server-side; keep dependency changes visible; run defined verification; and report changed files/checks. Automate important safeguards with CI where practical instead of relying only on prose.

Confidence is high for checked-in commands/configuration/docs. Operational team practices and hosting workflows are medium confidence because external systems were not accessible.
