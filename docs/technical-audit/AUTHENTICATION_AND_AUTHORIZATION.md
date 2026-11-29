# Authentication and Authorization Audit

## Scope

This is a source-level review. No credentials were used and no runtime service was contacted. The only account model found is AdminUser; no customer registration/login system was found in the inspected routes.

## Current admin architecture

| Concern | Implementation |
|---|---|
| Provider | NextAuth v4 Credentials in lib/auth.ts |
| User store | Prisma AdminUser with email, passwordHash, name, timestamps, lastLoginAt |
| Registration | No public signup found; scripts/create-admin.ts creates accounts out of band |
| Password hashing | bcryptjs comparison; reset/change hashes with cost 12 |
| Session | JWT strategy; eight-hour max age |
| Cookie | HTTP-only, SameSite=Lax; secure flag and __Secure- name in production |
| Login | /admin/login client form calls a validation/rate-limit action, then NextAuth signIn |
| Page protection | app/admin/layout.tsx checks auth() except exact login path |
| Mutation protection | Most app/admin actions check auth() individually |
| Roles | No role field or role policy; one admin class |
| Password reset | Email OTP and verified token; token consumption/password change transaction |
| Logout | Deletes auth cookies in current browser |

## Login lifecycle

Admin submits credentials → login client invokes loginServerAction → Zod validation and process-local IP limiter → action loads AdminUser and compares bcrypt hash → client invokes NextAuth signIn("credentials") → NextAuth authorize repeats user lookup/password comparison → NextAuth issues JWT cookie → browser navigates to /admin.

The first action does not issue a session. NextAuth verifies credentials again. The limiter is only in the custom action; the NextAuth endpoint is independently callable and bypasses that limit.

## Route and mutation authorization

app/admin/layout.tsx reads x-pathname added by proxy.ts. Only /admin/login skips the session check. proxy.ts itself only decorates the request and is not auth middleware.

Most admin mutations repeat auth() and reject a missing session. Examples include app/admin/projects/actions.ts, app/admin/events/actions.ts, app/admin/settings/actions.ts, app/admin/rera/properties/actions.ts, and app/admin/website-content/actions.ts. The Cloudinary signer also checks for a session. This is important because Server Actions can be invoked by POST outside the visible UI.

Checks usually establish only that session.user exists. There is no role or active-account field and no record ownership/tenant policy. app/admin/actions.ts logout has no explicit auth check, but only deletes the caller's cookies.

## Password reset and change

1. requestPasswordReset rate-limits by IP and normalized email.
2. Unknown admin email receives a generic success message.
3. Existing admin email uses sendOtp from app/(public)/quote/otp-actions.ts.
4. verifyPasswordResetCode returns a verifiedToken after code verification.
5. resetAdminPassword validates email, UUID token, and matching password confirmation; it hashes with bcrypt cost 12.
6. A Prisma transaction marks the verified, unused, unexpired OTP row used and updates the matching admin password.
7. Supported auth cookie names are deleted in the current browser.

The authenticated changeAdminPassword flow checks the current password and updates the hash. It records failed-attempt counts, but does not reject a request based on a previous limit result before doing the next password check; this is weaker than a strict lockout. Password reset/change does not revoke JWTs already issued in other browsers, so they can remain valid until eight-hour expiry.

## Public verification is not customer authentication

The REALSPACE quote flow uses email OTP to verify a quote contact address. EmailOtp stores a bcrypt hash and expiry/attempt/verified/used state. Quote creation checks the token and consumes it in the same transaction as lead creation. This is contact verification, not a customer session.

RERA uses ReraVerificationChallenge for phone and email verification. Email codes are HMACed with a server secret; phone verification is confirmed through a provider callback. Challenge state binds form type, normalized phone/email, attempt, expiry, and one-time consumption. Selected RERA enquiry sources require both verified timestamps. This proves contact-channel control, not customer identity.

## Server versus UI checks

**Server-enforced:** admin layout session gate; individual admin action checks; upload signer session check; server-side database loading.

**UI-only/usability:** navigation visibility, login view, inactivity tracker, disabled/loading controls, client validation. These are not authorization. The custom login action limiter is not a complete server-wide limit because the NextAuth handler is directly callable.

No per-record ownership exists because the current product is single-admin and has no customer-owned order or tenant data.

## Limitations and e-commerce adaptation

- Direct NextAuth credential calls bypass the custom limiter.
- General Map-based rate limits are local to a process.
- JWT sessions have no server-side revocation after password changes.
- MFA, recovery codes, durable lockout, roles, and account-disable state were not found.
- Session-presence checks are not permission/resource-policy checks.
- Forwarded IP attribution depends on trusted proxy configuration.

Do not copy the one-admin model as customer authentication. Decide separately on customer accounts, guest checkout, staff roles, support tools, tenant scoping, and step-up authentication. Authorize every order/address/payment/refund/inventory mutation server-side against principal and ownership. Throttle at the verification boundary and define token revocation/recovery semantics.

Confidence is high for implementation details based on lib/auth.ts, login/reset actions, admin layout, schema, and route handler. Runtime behavior and proxy configuration were not tested.
