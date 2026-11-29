# Security Audit

**Scope:** Static repository inspection only. No database or external service was contacted. No attack traffic, dependency scan, build, or runtime test was performed. No secret values are included.

## Classification

1. Implemented and verified in source/configuration.
2. Partially implemented or materially limited.
3. Discussed/planned but not implemented as stated.
4. Missing in inspected repository.
5. Unable to verify from repository evidence.

“Verified” means source exists, not that a live deployment was tested.

## Findings summary

| Severity | Finding | Class | Confidence |
|---|---|---:|---|
| High | Admin CRUD generally checks session server-side; one-admin design | 1 / partial | High |
| High | Editable settings are serialized into raw JSON-LD script content; potential stored script-context injection | 2 | High for unsafe sink; exploitability not runtime tested |
| High | Login limiter exists only in a custom action; NextAuth credentials endpoint is independently callable | 2 | High |
| Medium | General rate limiter is process-local; RERA verification also has DB-backed limits | 2 | High |
| Medium | Cloudinary format/size rules are returned to clients but not part of the direct upload signature | 2 | High |
| Medium | JWT sessions cannot be revoked across browsers after password change/reset | 2 | High |
| Medium | CSP permits unsafe-inline/unsafe-eval and image config permits any HTTP(S) host | 2 | High |
| Medium | Admin actions generally check session presence, not role/active-account status | 2 | High |
| Medium | Input validation exists but bounds and strictness vary | 2 | High |
| Unknown | Dependency advisories, database grants, production headers, backups, and provider controls | 5 | High |

## Authentication, session, and authorization

**Implemented:** lib/auth.ts configures NextAuth v4 Credentials. It loads AdminUser, uses bcryptjs.compare, updates lastLoginAt, and issues JWT sessions with an eight-hour maxAge. The session cookie is httpOnly, SameSite=Lax, and secure in production. Password reset/change uses bcryptjs.hash with cost 12. app/admin/layout.tsx checks a session before rendering protected pages. Most admin mutations independently call auth(); the Cloudinary signer also requires a session.

**Partial:** there is no role, permission, or account-disabled field. Access is effectively any valid AdminUser. Most mutations check session presence rather than a role or current active-account state.

**Login throttling gap:** app/admin/login/actions.ts applies the in-memory limiter before its password check, but the login UI then calls NextAuth signIn, whose Credentials authorize callback independently checks the credentials and does not invoke that limiter. A caller can submit directly to app/api/auth/[...nextauth]/route.ts and bypass the custom limit. The local Map limiter also resets on process restart and is not shared between instances.

**Session invalidation gap:** password reset and change clear cookies only in the browser making the request. JWTs issued to other browsers remain valid until expiry. There is no server-side session table, token version, or revocation list. Logout deletes the caller's cookies but cannot revoke other JWTs.

**Reset flow:** requests are rate-limited by IP and email and unknown accounts receive a generic response. Code verification uses the shared EmailOtp flow. Reset token consumption and password update happen in one database transaction. Password rules require at least 8 and at most 128 characters. No MFA, recovery codes, or durable account lockout were found.

## Input validation and injection

**SQL injection (1):** inspected application persistence uses Prisma model APIs; no raw SQL API was identified in the inspected paths. This says nothing about database grants or uninspected files.

**Validation (2):** Zod is used for many public forms, admin forms, login, OTP, and RERA payloads. Server actions commonly use safeParse. Boundaries vary: contact fields have minimum lengths without consistent maximums; quote optional strings/numbers lack consistent upper bounds; some CMS FormData handlers perform manual checks instead of schema validation. Server validation exists for core contact/quote writes, but is not uniformly strict.

**Stored XSS concern (2):** app/(public)/layout.tsx builds JSON-LD using fields loaded from editable SiteSettings and places JSON.stringify(jsonLd) into a raw script tag via dangerouslySetInnerHTML. JSON.stringify does not escape a literal closing script sequence for HTML parsing. Treat this as a likely stored-XSS risk if a value such as companyName or address can contain that sequence. No runtime exploit was tested. Ordinary React text output is escaped by React; this raw sink is different.

The RERA acknowledgement email escapes the recipient name before embedding in HTML. General lead and RERA notification emails are plain text. Prisma parameterization does not sanitize HTML, JavaScript, URL, or email contexts.

**CSRF (5/partial):** NextAuth handles its own auth protocol. Next.js Server Actions are POST-only and framework-managed, but this audit did not test origin checks or deployment behavior. No explicit Origin/CSRF token check was found in custom route handlers. Custom endpoint protection is not independently verified.

## Rate limits and abuse

lib/rate-limit.ts stores counters in a JavaScript Map. It is process-local, ephemeral, not shared between serverless workers, and has no periodic global cleanup. Contact, quote, custom login, password reset, and public RERA enquiry use it. These limits are best effort, not deployment-wide controls.

RERA phone/email verification additionally uses ReraVerificationRateLimit in PostgreSQL, storing HMACed identifiers and applying destination/IP counters transactionally. Cleanup is opportunistic. Correct IP attribution depends on a trusted proxy normalizing forwarded headers.

Honeypots exist for contact, quote, and RERA enquiry. No CAPTCHA or centrally configured WAF was found. Honeypots are a weak spam signal, not a human-authentication control.

## Cookies, headers, and image fetching

NextAuth session cookie flags are configured. next.config.ts sets X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy: strict-origin-when-cross-origin, and CSP. CSP includes unsafe-inline and unsafe-eval in script-src; img-src permits broad https: and http: sources. The RERA CSP adds Maps and jsDelivr. This weakens the script-injection protection CSP can provide. HSTS is not configured in repository source; the host may add it, which is unverified.

next.config.ts remotePatterns permits all HTTP and HTTPS hosts with a wildcard hostname. This is broader than the observed Cloudinary use case and expands Next Image remote-fetch surface. Whether private network fetches are reachable depends on the deployed Next/Image implementation and network environment; no runtime test was performed.

## Upload security

The admin-only /api/cloudinary/sign route signs browser-to-Cloudinary uploads and restricts direct-branch folder names. It returns resource type, allowed formats, and a nominal 100 MB limit for applicable folders. The application does not proxy bytes.

The generated direct-upload signature contains timestamp and folder; allowedFormats and maxFileSize are returned separately and are not included in the signed parameter set. Client-returned values are not authoritative against a modified client. The paramsToSign branch signs caller-supplied parameters without applying the direct-branch folder/type/size policy. App-side MIME sniffing, malware scanning, and independent content moderation were not found. Cloudinary-side enforcement was not verified.

## Secrets, PII, and third-party services

.env* is ignored except .env.example. Code reads server credentials through process.env; public Cloudinary account identifiers/API key are used for browser upload while the API secret stays in server code. The sample environment file does not appear to list every RERA SMTP and WhatsApp variable. No central required-variable schema was found. A local .env exists, but its contents were not inspected.

Leads and RERA enquiries contain names, phone numbers, email, locality, messages, and quote details. No field-level encryption or retention/deletion workflow was found. Admin page/action checks protect inspected lead areas, but database grants, backups, operator access, and audit logging were not inspected. Some catches log raw exception objects; inspect production logs for PII/provider details before adopting that pattern.

RERA callback validates provider-returned phone server-side and matches it to current challenge/attempt/expiry. WhatsApp sends enquiry data to a configured recipient. Vendor retention and provider account security are outside this repository audit.

## Dependencies and deployment

package-lock.json is committed. Some packages are exact-pinned and many use semver ranges. No vulnerability scan was run; dependency status is unable to verify (5). No deployment manifest, CI workflow, backup configuration, or database least-privilege policy was found in the repository search. Older doc/SECURITY.md discusses Vercel HTTPS and other controls, but prose does not prove those controls exist in deployment.

## Priorities for a future implementation

1. Serialize JSON-LD safely for script context or render only values escaped for that context.
2. Enforce login throttling at the actual credential-verification endpoint using a durable shared store and trusted proxy IPs.
3. Enforce upload policy in signed parameters or provider presets; validate type, format, size, folder, and ownership before persisting.
4. Define session revocation after password change/reset.
5. Narrow image hosts/protocols and reduce unsafe CSP directives where compatible.
6. Add role and active-account checks before multiple staff users exist.
7. Define PII retention/deletion and use redacted structured logs.
8. Add dependency advisory checks and document production HTTPS, backups, environment separation, and database grants.

Confidence is high for source-level controls and gaps named above. Runtime exploitability and provider/deployment behavior are medium or unverified as stated.
