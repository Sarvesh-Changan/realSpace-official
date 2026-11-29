# Authentication, Authorization, and Security Plan

**Status:** Proposed controls for a new project. The existing security audit is the baseline for lessons learned, not proof these controls are implemented. No code, credentials, or external systems were changed or tested.

## Threat and trust boundaries

Treat browsers, cart contents, query parameters, uploaded files, webhook payloads, forwarded IP headers, and all client-supplied prices/statuses as untrusted. Server actions and route handlers are public request boundaries even when no visible form links to them. Authentication identifies a principal; authorization decides whether that principal may perform an operation on a particular resource.

Primary assets: customer identity/contact/address data, staff accounts, catalog integrity, stock, order totals and state, future payment evidence, media, credentials/secrets, and audit history. Likely threats include credential stuffing, account takeover, IDOR, malicious uploads, stored/reflected XSS, CSRF, order duplication, inventory races, price tampering, role escalation, PII leakage, and replayed webhooks.

## Authentication

- Select the provider only after account policy is approved: password, email/phone OTP, passkeys, federated sign-in, or a combination. Do not assume all users have email or smartphone access.
- Keep authentication behind a small server-only module that exposes current user, session lifecycle, and step-up verification. Do not duplicate credential checks in separate endpoints.
- For passwords: use a maintained password-hashing algorithm with recommended parameters, generic failure messages, reset tokens that are random, single-use, short-lived, hashed at rest, and rate-limited at the actual verifier. Require breached-password screening if appropriate; avoid arbitrary rules that push predictable passwords.
- If OTP is selected: use short expiry, one-time use, bounded attempts, separate purpose-bound challenges, delivery abuse limits, and a durable shared store. Contact verification is not account authentication until the challenge is correctly bound to the account/action.
- Enforce unique verified identifiers under explicit normalization rules. Account linking must require proof of control of both identities; do not silently merge accounts by unverified email.
- Provide secure registration, verification, login, recovery, session listing/revocation, logout, and account disable flows. Avoid exposing whether an account exists in reset responses.
- Apply durable credential throttling at the authentication endpoint and account/device/destination dimensions; add edge protection as a layer, not a replacement for application limits. Trust client IP only through explicitly configured trusted proxies.

The old audit documented NextAuth v4 Credentials with JWT sessions, an independently callable authorization endpoint that bypassed a custom login action's limiter, and no revocation of other clients' JWTs after reset/change. Do not carry those weaknesses into the new account system. Current Auth.js documentation says its current docs cover `next-auth@5.0.0-beta`; the Credentials provider delegates password storage, reset, and throttling to the application. Compare that lifecycle and alternatives at implementation time rather than assuming a package name is a security decision.

## Session security

- Prefer revocable server-side sessions or enforceable session/version checks for accounts and staff. Rotate session identifiers after authentication and privilege changes.
- Cookies: `HttpOnly`, `Secure` in production, `SameSite=Lax` or stricter where flows allow, narrow path/domain, appropriate short idle and absolute expiry, and no tokens in local storage.
- Revoke all sessions on password reset, credential compromise, account disable, and high-risk permission changes. Provide session expiry and audit visibility.
- Do not put secrets or unnecessary PII/permissions in browser-readable session claims. Re-check current account status and staff permissions on sensitive writes.
- Consider MFA/passkeys for privileged staff; select the enforcement point and recovery process before granting admin access.

## Authorization model

Adopt RBAC for staff capabilities plus relationship/ownership checks for data. Suggested permissions include `catalog.read/write/publish`, `category.write`, `inventory.read/adjust`, `order.read/update/cancel`, `customer.read/export`, `translation.review/publish`, `content.write`, `reports.read`, `staff.manage`, and `security.audit.read`. The final role matrix is a business decision.

- Default deny. A hidden button or protected admin layout is not an authorization boundary.
- Every Server Action, Route Handler, webhook management endpoint, and protected data loader checks authentication and required permission server-side.
- Every customer order/address/cart access includes an owner predicate in the query or domain service. Return non-disclosing not-found/forbidden responses according to policy.
- Scope staff access by task and, if needed, region/store/warehouse. Require step-up for staff creation, role changes, exports, and sensitive settings.
- Check active/disabled status and current permission state. Log grants, revocations, failed denied actions, and privileged writes.

## Input, output, XSS, and CSRF

- Parse and bound all inputs with shared schemas. Validate lengths, enums, locale, ID format, numeric ranges, array counts, sort keys, filters, and unknown fields. Client validation improves usability but never replaces server parsing.
- Use ORM parameterized queries; do not concatenate user input into SQL. If full-text/raw SQL is later needed, parameterize and review it separately.
- Render user/catalog text through normal framework escaping. Sanitize rich HTML with an allowlist before storage/rendering; avoid raw HTML sinks. Serialize JSON-LD safely for script context, avoiding literal closing-script injection. Escape email HTML by context.
- Use a restrictive Content Security Policy with nonces/hashes where supported; avoid broad wildcard image hosts and unsafe directives unless a documented compatibility need remains.
- Protect cookie-authenticated mutations with framework protections and explicit Origin/Host validation or CSRF tokens for custom route handlers. Never use GET for state changes. Configure trusted host/proxy behavior and test same-site/cross-origin cases.
- Use safe redirects and canonicalize URLs to prevent open redirect and locale/path confusion.

## Price, cart, inventory, and order integrity

1. Treat submitted product/variant IDs and quantities as a request only. Reload product publication state, variant price, current inventory, promotions, tax, and shipping eligibility on the server.
2. Use integer minor-unit arithmetic and one shared pricing service. The browser can display an estimate; the server returns the authoritative breakdown and stores an order-time snapshot.
3. Verify selected address belongs to the customer, validate required delivery fields, and re-check pin-code/serviceability at order submission.
4. Reserve stock using atomic conditional database changes/locks inside the order transaction. Reject unavailable/oversold items; quantity changes and cancellation follow the same service.
5. Use idempotency keys for order submission and future payment callbacks. Duplicate requests return the existing result rather than duplicate orders/reservations.
6. Enforce allowed order transitions in a domain service, append status history, and preserve an actor/reason. Customers cannot set internal status or payment state.
7. Keep payment method selection separate from payment status. Phase 1 stores no gateway credentials and has no payment capture. COD/manual methods are configurable only after business approval.
8. Add tests for concurrency, stale prices, duplicate submits, invalid state transitions, cancellations, and role/ownership boundaries before launch.

## Upload and media security

- Restrict uploader to authorized staff and specific product/media permissions.
- Issue short-lived signed upload instructions bound to allowed folder/object key, content type/format, max size, and intended owner/entity. These restrictions must be provider-enforced or verified by a server-side upload proxy; values merely returned to JavaScript are not enforcement.
- Verify provider response and ownership before attaching an asset. Use generated object keys, not client paths. Limit image dimensions/decompression, strip unsafe metadata where appropriate, and consider malware scanning for non-image files.
- Keep private originals/private documents in private storage; publish only approved renditions. Enforce deletion/orphan cleanup with retry and audit, separate from DB transaction where provider calls are external.

## Rate limiting, abuse, and availability

Use a shared distributed store or trusted platform limiter for login, password recovery/OTP, registration, search abuse, cart/order submission, and upload signing. Apply per-account, per-IP/network, per-destination, and global limits carefully to avoid easy denial of service. Bound request body size and execution time. Add bot mitigation only where abuse evidence justifies it. Honeypots alone are not an authentication control.

Use queue/outbox retries with bounded backoff and dead-letter visibility for email/SMS. Provider outages must not corrupt committed orders. Configure database connection limits, request timeouts, and graceful error responses.

## Customer privacy and audit

- Collect only fields needed for delivery, support, and approved notifications. Document purpose, consent, retention, deletion/anonymization, correction/export, and incident handling with the business and legal advisers.
- Encrypt transport and managed storage; restrict production database access and backups to authorized operators. Minimize PII in logs and monitoring labels.
- Redact passwords, OTPs, session tokens, reset tokens, payment data, and full addresses from logs/events. Use stable internal IDs instead of raw PII when possible.
- Admin activity logs are append-only application records for security-relevant changes. Record actor, action, target, result, timestamp, correlation ID, and a redacted diff. Protect read/export rights and define retention; logs do not replace database backups.
- Establish separate development/staging/production secrets and databases. Do not use production customer data in development or test fixtures.

## Future payment and webhook boundary

When a gateway is approved, put it behind a `PaymentProvider` interface. Create an attempt record with amount/currency/order binding and idempotency key. Verify webhook signatures against raw request bytes using provider guidance, validate event amount/currency/reference, deduplicate provider event IDs, and transition payment state through an allowed state machine. Never trust a browser return URL as payment proof. Reconciliation and refund behavior require separate design.

## Security verification gates

Before production, require automated tests for authorization/IDOR, schema boundary cases, XSS contexts, CSRF/origin behavior, rate limits across instances, upload restrictions, price tampering, inventory contention, idempotency, permission revocation, and PII redaction. Add dependency/advisory scans, secret scanning, migration review, backup restore drill, and an incident contact/runbook. This is a test plan, not a claim tests have been run.
