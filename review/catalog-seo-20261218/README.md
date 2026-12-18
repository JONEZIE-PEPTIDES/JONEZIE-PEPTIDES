# Catalog SEO and responsive refinement — December 18, 2026

- Shared `product-seo.js` generates catalog-backed ProductGroup/variant/Offer and breadcrumb data in both initial HTML and the browser. Real option codes remain the SKUs; strength/pack URLs identify individual selections.
- Public one-item automatic pricing is used (25% for eligible items), with shared integer-cent rounding. Conditional 40% and personalized partner prices are not advertised as unconditional search offers. Existing product titles, descriptions and canonical URLs remain.
- GLP-3(RT) is the public name. Existing Reta/retatrutide search aliases are verified in catalog and navigation search; no alternate term was added to names or descriptions. Existing asset paths and canonical URL are preserved.
- Gray image gutters came from fitting square approved photographs into 4:3 windows with a gray matte. Natural image dimensions now determine the card, detail and related-image height. No photo assets changed.
- Removed the late single-column phone rule; retained two columns with compact, readable pricing and 44px actions.
- Generated product pages use the same production image/name overrides and shared pricing as the storefront. Hidden discovery products have no advertised offer. Fixed UTF-8 and literal JSON replacement in the generator.

## Verification

21 Node tests passed (schema/price/stock/static-runtime consistency, search alias and public names, purchase controls, cart, automatic pricing and backend calculations). Five COA SEO checks passed.

Actual Chromium browser checks: catalog at 320, 375, 390, 430, 768, 1024, 1440 and 1920px; no document/card overflow. Two columns on phones, three on desktop. Catalog and navigation search for Reta return GLP-3(RT). Single desktop result remains about 363px wide. Homepage phone grid has two columns. Product detail variant/pack selection works, photo is square without side matte, and schema stays at the stable public offer even with a qualifying cart.

No real order submission or customer email was performed. Safari on a physical iPhone, Google Rich Results Test and Search Console recrawl/indexing have not been verified in this session. Structured data does not guarantee rich results or indexing.

Rollback baseline: c3252caf555745e75b7bb65a8d3373fa01c72a28.
