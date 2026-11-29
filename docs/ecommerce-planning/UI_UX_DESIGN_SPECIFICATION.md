# UI/UX Design Specification

**Status:** Original design direction for discussion. Pisum Foods is a visual reference only; do not reuse its identity, logo, copy, or images.

## Reference analysis and limits

Public content extraction of Pisum Foods shows:

- **Homepage:** introductory brand/hero statement; a Popular Products group; numbered value propositions; a broad product-range section; testimonial; an India-market content section; client logos; enquiry form; and a detailed footer.
- **Header/navigation:** Home, About, a large Products category menu, Certificates, supplier/business links, Blogs, and Contact. Product categories are discoverable from both navigation and the body.
- **Category/product content:** category pages use a category-focused introduction and lists of product names. The inspected Puffed Rice detail page presents descriptive copy, a specification table, ingredients/nutrition, uses/benefits, and an enquiry route.
- **Retail shopping gap:** the observed public pages are an export/catalog enquiry experience. They do not establish retail product cards with prices, variants, cart controls, checkout, stock status, or consumer order tracking. Those interactions must be designed for this project from its requirements.
- **Typography, colors, exact spacing, and responsive behavior:** semantic page text alone cannot verify exact font families, color values, pixel spacing, breakpoints, or mobile menu behavior. The public pages were not captured in a visual browser viewport or device emulator during this planning pass. Treat those visual properties as unverified and validate them with a later reference screenshot review.

Source pages: [homepage](https://pisumfoods.com/), [product range](https://pisumfoods.com/product-range), [grains and cereal category](https://pisumfoods.com/grains-and-cereal), [puffed rice detail](https://pisumfoods.com/pulses/puffed-rice). The site's product-led navigation and category imagery/content hierarchy are inspiration, not a design to copy.

## Original design direction

Create a warm, trustworthy, image-led Indian storefront. Use generous white or softly tinted surfaces, a restrained brand color, and a contrasting action color selected with the owner. Use original product photography and an original wordmark. Avoid choosing a food palette until the product category and brand are confirmed. Typography should pair a highly legible UI sans-serif with an optional expressive display face; confirm glyph coverage and rendering for every launch script before approval.

Design principles:

1. Product and price clarity before decorative content.
2. Category discovery stays easy on desktop and mobile.
3. Stock, variant, delivery, tax/fee, and payment information is visible before commitment.
4. Every action has an accessible name, keyboard state, focus indicator, and useful feedback.
5. Translation expansion is part of layout design, not a late text swap.
6. Use real category-specific imagery with alt text; never copy Pisum assets.

## Global header and navigation

**Desktop:** announcement/operational strip only if it conveys a confirmed promise; primary row with original logo, category navigation, prominent search, language picker, account, and cart count. Use a compact sticky header only if it does not obscure content or focus. Category menu should support keyboard and pointer, and not require hover alone.

**Mobile:** compact header with menu, logo, search entry, and cart. Provide an easy-to-reach full search page or expandable search input. Category drawer uses nested disclosure controls with clear back navigation. Language selection is reachable without scrolling to the footer. Do not create a narrow desktop menu that forces horizontal scrolling.

## Homepage structure

Proposed order, subject to product and brand decisions:

1. Header and optional clearly substantiated delivery/returns notice.
2. Hero with original campaign/product imagery, concise promise, and one primary action (shop categories or browse collection).
3. Category tiles with original imagery and localized labels.
4. Curated featured products: image, localized title, variant/pack hint when relevant, current price, optional compare-at price only if genuine, availability, and add/select action.
5. Trust/service information grounded in approved facts (shipping coverage, support, sourcing/quality, returns); no unsupported badges or claims.
6. Seasonal/editorial content or newly added products when managed by admin.
7. Reviews or testimonials only with appropriate permission and provenance.
8. Newsletter/offer area only after consent, content, and data handling are approved.
9. Footer with category links, help/contact, policies, language selection, and accessible social links if accounts exist.

Avoid using the reference's B2B value-proposition sequence verbatim. A consumer store homepage should prioritize useful product discovery and buying confidence.

## Product listing/category page

- Breadcrumb and localized category heading/description.
- Result count and sort options backed by server-validated values.
- Desktop filter sidebar and mobile filter sheet with applied-filter chips and clear-all action.
- Product grid with consistent card image ratio, meaningful alt text, title, relevant option/size indication, price, stock/availability, and accessible add/select button.
- Pagination or crawlable page navigation; retain category, locale, filters, and sort in URLs. Do not rely exclusively on infinite scroll.
- Empty, loading, unavailable, and error states; suggest related categories without hiding the failed query.
- Filters are based on approved catalog attributes; do not invent a food-only taxonomy.

## Product detail page

- Breadcrumb, product name, image gallery/zoom, localized short and full descriptions, SKU/reference when useful, reviews only if enabled, and product specifications.
- Variant selection (such as size/pack/color only if applicable), clear selected state, price and unit basis when relevant, stock status, quantity stepper, and add-to-cart action.
- Delivery availability checker only after a serviceability source exists; never promise delivery from a guessed pin-code rule.
- Show applicable tax/fee, delivery, returns, and payment information before order submit. Label estimated costs clearly and resolve them server-side before placement.
- Mobile purchase action may use a sticky bottom bar but must respect safe areas, keyboard, consent overlays, and screen readers.
- Show related/alternate products only when they help customers; avoid deceptive urgency, false scarcity, or unsupported claims.

## Cart, checkout, and order status

Cart shows item, selected variant, quantity, current indicative price, stock changes, removal/save behavior, and subtotal. Server recalculates on each material update. If product price/stock changed, explain and request confirmation before order placement.

Checkout should be a short, linear flow: delivery/contact details; delivery method if available; payment/collection method only when enabled; final review with item totals, discounts, tax, shipping, and total; explicit place-order action. COD is not displayed unless approved. Because no online payment exists in Phase 1, confirmation copy must say the order is placed/received for the actual operational state and must not imply a charge/capture. The exact wording depends on order confirmation policy.

Order detail shows status timeline, items and snapshots, delivery address, selected payment method and distinct payment state, support/cancel actions when policy permits, and tracking only when integrated. Do not expose internal notes or another customer's details.

## Typography, color, spacing, and imagery

Exact brand values remain for the brand decision. Establish semantic tokens for canvas, surface, text, muted text, border, primary action, secondary action, success/warning/error, focus ring, spacing, radius, shadows, content width, and breakpoints. Maintain sufficient contrast and never communicate stock/error state by color alone.

Use fluid type and spacing with a consistent scale. Body copy should remain readable on low-resolution mobile screens; use strong heading hierarchy and avoid overly condensed fonts. Verify every chosen font's glyph coverage, shaping, numeral forms, and weight availability across all launch scripts. Prefer optimized responsive image renditions, explicit dimensions/aspect ratios, and lazy loading below the fold; prioritize the first viewport's hero/product image.

## Responsive and accessible behavior

Mobile-first layouts should cover narrow phones, large phones, tablets, laptops, and wide screens. Reflow cards, filters, navigation, tables, admin editors, and order summaries without horizontal overflow. Test long product names, translated copy expansion, large text, browser zoom, reduced motion, and touch target sizing.

Target WCAG 2.2 AA as the design goal, subject to implementation verification: semantic landmarks, logical headings, keyboard access, visible focus, labeled controls, error summary/field association, status announcements, dialog focus trapping/restoration, contrast, alt text, and correct `lang` per localized content. This is a target, not a compliance claim.

## SEO and performance presentation

Use localized canonical routes, product/category metadata, breadcrumbs, product structured data only for accurate current fields, and published-locale `hreflang`. Ensure indexable pages work without client JavaScript for core content. Do not index account/cart/checkout pages. Measure Core Web Vitals with realistic mobile assets and slow connections; keep product imagery sized and compressed.

## UX decisions to approve

Store brand and palette, product domain, hero content, product photography style, trust claims, review/offer policy, category facets, shipping checker, returns/cancellation information, COD/manual methods, language subset and fallback display, and whether guest cart/checkout is allowed.
