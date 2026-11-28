# Vehicle-page consolidation — 28 November 2026

## Result
- One shopping page per recorded car model: 35 model pages remain available.
- 28 models have at least three active products with exact model compatibility and remain indexable and linked.
- Seven thinner model pages return 200 with `noindex, follow`, are absent from the sitemap and navigation, and appear as unlinked entries in `/vehicles`.
- Model pages group products by category, vehicle-listed first, with short universal groups expandable on the same page.
- Year, seat-cover colour, budget, fitment and sorting use local page state, not new URLs. Existing model `?year=` variants have a clean canonical and `noindex, follow`.
- Existing category and collection pages remain intact. Product prices and stored compatibility are unchanged.

## Permanent redirects
The companion CSV lists 17071 concrete paths, each checked against the running preview for HTTP 301 and its exact Location header.

Covered families across 35 models, 24 category prefixes/aliases and every recorded model year:
- `/{category}/{make}-{model}` → `/{make}-{model}-accessories`
- `/{category}/{make}-{model}-{year}` → the same model page
- `/{make}/{model}/{year}/accessories` → the same model page
- `/{make}/{model}` and `/{make}/{model}/{year}` → the same model page
- Any other subpath below a recognised make/model redirects to the model page; this unbounded family cannot be individually enumerated.
- Recognised category prefixes with an unlisted model fall back to their canonical category. The CSV includes one verified fallback per prefix.
- Unlisted model below a recognised make falls back to `/vehicles` because no parent category can be determined.
- Redirects target existing model pages even when those models are thin/noindex; no invented replacement model is used.
- Products, blog pages, collections, admin, delivery and unrelated routes are not covered by these redirects.

These run before page rendering and return an actual 301 without relying on JavaScript. Redirect-only loaders also preserve in-app navigation behavior.

## Thin model pages
- `/toyota-avalon-accessories`
- `/toyota-4runner-accessories`
- `/toyota-matrix-accessories`
- `/lexus-es330-accessories`
- `/lexus-gx470-accessories`
- `/mercedes-benz-ml-class-accessories`
- `/land-rover-range-rover-accessories`

## Verification
- 34 selected regression tests passed, including 19 consolidation tests.
- All 17,071 CSV mappings returned the expected 301 and Location.
- All 35 model pages returned 200; all 28 indexable models appear in the category sitemap and all seven thin models are excluded.
- Camry 2011/2012 local year filtering changes the listed custom sets without changing the URL; Sienna prioritises seven-seater covers.
- Added a real ₦160,000 Camry seat cover and read it back through View Cart.
- Sampled homepage, vehicle hub, categories, models and a blog guide: no retired vehicle links, year query links, or thin-model navigation links.
- Desktop, 951px tablet and 390px phone layouts checked; genuine catalogue photos loaded and no runtime errors occurred.

## Deployment
Changes are saved in the project but must be published to affect caraccessories.ng. Google recrawl and ranking outcomes cannot be guaranteed; near-duplicate pages do not automatically incur a Google penalty, and consolidation is not a promise of improved rankings.
