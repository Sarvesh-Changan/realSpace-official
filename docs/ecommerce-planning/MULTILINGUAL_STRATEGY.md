# Multilingual and Localization Strategy

## Goals

Support English, Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam, and Punjabi at launch or in a staged rollout, while allowing further locales without schema redesign. Localization includes interface messages, product/category content, navigation, SEO metadata, formatting, and operational notifications—not only translated buttons.

## Proposed implementation

- Use locale-prefixed canonical URLs: `/{locale}/...`, with a configured default locale. Keep the locale in the URL as the source of truth for public pages.
- Evaluate `next-intl` for Next.js App Router routing, message catalogs, server/client message access, metadata, and number/date formatting. Its official docs explicitly cover localized routing and formatting. Confirm current support against the exact Next.js version selected before implementation.
- Keep interface messages in version-controlled locale catalogs, organized by feature and namespaced. Avoid scattering literal text or translating technical status keys at runtime.
- Store product and category content in translation tables keyed by entity and BCP 47 locale. Include localized title, descriptions, slug, SEO title/description, and publication/review metadata.
- Store supported locales/configuration as data. Do not use a fixed enum that requires a schema migration every time a language is added.
- Use one explicit default content locale (unresolved) and per-locale publication status. A locale can be enabled before every product is translated, but do not silently publish machine-generated or empty content as reviewed copy.

## Route and language-switch behavior

The language selector should display native language names (English, हिन्दी, मराठी, ગુજરાતી, தமிழ், తెలుగు, বাংলা, ಕನ್ನಡ, മലയാളം, ਪੰਜਾਬੀ), preserve the user's current product/category context when an equivalent translation exists, and otherwise navigate to the localized home/category fallback with an explanation. It must remain keyboard-operable and visible on small screens.

Do not rely on browser `Accept-Language` alone. On first visit, optionally suggest a locale based on browser preference, but preserve explicit user choice in a cookie/profile according to the approved persistence policy. Deep links must work without prior cookie state. Locale switch must not mutate cart, account, or order data.

Route mapping should use translation slugs per locale, not machine-translated English slugs. The server resolves `(locale, slug)` to one published entity. Reject disabled locales and invalid locale codes cleanly. Keep locale in internal links and form actions.

## Translation and content workflow

1. Content manager creates or updates source-language product/category content.
2. Translation rows are created in draft state, with source revision and translator/reviewer metadata.
3. A native-language reviewer previews product cards, details, filters, metadata, and checkout labels in context.
4. Reviewer publishes the translation. Published pages expose only approved locale content.
5. Source content changes mark translations stale for review where meaning/claims may have changed.

Admin tools should show per-locale completion and state (missing/draft/review/published/stale), offer side-by-side source/target editing, preview localized routes, and prevent publishing required fields that are blank. Machine translation can be an optional drafting aid only after business approval; it must not auto-publish regulated, safety, ingredient, or legally consequential claims.

## Missing-translation fallback

Fallback must be explicit per content type:

- Interface messages: fallback to the approved default locale and mark the UI/document language consistently; avoid blank buttons or raw keys.
- Product/category content: configurable choice between withholding the item in that locale or showing default-language copy with a visible language label. Do not silently mix languages as if translated.
- SEO: only emit localized title/description and `hreflang` for a genuinely published locale page. Canonical/fallback behavior must avoid duplicate or misleading translated URLs.
- Emails: use the order/account locale if an approved template exists, otherwise the default language. Store the locale chosen at order time for consistent transactional communication.

Business must approve whether untranslated catalog items are hidden or shown with clearly labeled fallback text, and what the default language is.

## SEO for locales

- Include locale in canonical product/category URLs and generate `hreflang` alternate links only for published equivalents.
- Generate localized `title`, description, Open Graph text, breadcrumb labels, product structured data, and sitemap entries from reviewed translations.
- Prevent duplicate content through canonical rules; do not claim the same English page is a fully translated page just because its route has a locale prefix.
- Use locale-specific product slugs with stable redirects when slugs change. Keep order/account/cart pages out of search indexing.
- Use safe JSON-LD serialization and avoid placing unescaped editor-controlled text inside raw script tags.

## Formatting and script quality

- Use `Intl.NumberFormat(locale, { style: "currency", currency: approvedCurrency })` for prices and locale-aware date/number formatting. INR is a provisional recommendation to confirm; this does not assume multi-currency sales.
- Keep numeric values machine-readable and normalized in storage. Format digits and grouping for presentation only. Do not parse formatted localized numbers as database values.
- Use Unicode/UTF-8 throughout database, app, emails, URLs, and exports. Test font coverage for Devanagari, Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam, and Gurmukhi; provide robust system fallback stacks and avoid clipping conjuncts/diacritics.
- Support longer translated labels, wrapping, line-height, and accessible zoom. English-only fixed widths and truncation are not acceptable for core product or checkout content.
- Search normalization must preserve script and locale meaning. Transliteration and phonetic search may help but should be a separate tested feature; never replace original script input.

## QA requirements

For each enabled locale, test message coverage, route switching, localized slugs, missing translation behavior, search/filter labels, price/date formatting, form errors, screen-reader language tags, text expansion, font glyphs, mobile layouts, email templates, SEO alternates, and database round trips. Use native reviewers for linguistic correctness. Automated tests can detect missing keys and malformed routes but cannot approve translation quality.

## Decisions to approve

Default locale and launch language subset; human translation vendor/reviewer model; machine translation policy; untranslated product visibility; language detection/persistence; currency and numeral display preference; locale-specific SEO review owner; and whether customer service can support all enabled languages.

## References

[next-intl documentation](https://next-intl.dev/docs/getting-started) describes localized routing, rendering, and formatting support for Next.js. Verify exact version and setup against the chosen Next.js release before coding.
