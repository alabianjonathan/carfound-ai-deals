# CarAccessories.ng SEO cleanup — 28 November 2026

## Result

| Measure | Before | After |
|---|---:|---:|
| URLs in the four sub-sitemaps | 536 | 536 |
| Static page URLs | 17 | 17 |
| Category/collection/vehicle URLs | 85 | 85 |
| Product URLs | 316 | 316 |
| Blog URLs including the index | 118 | 118 |
| Sitemap URLs with lastmod | 433 | 536 |
| Broken/redirected link destinations found in the initial crawl | 10 | 0 |
| Assistant crawlable words | 8 | 718 |

**No public pages were deleted or unnecessarily redirected.** The existing sitemap already excluded retired vehicle/year pages and thin model pages, so its total remains unchanged. There are 577 self-canonical, indexable pages in the final linked crawl, including pagination pages outside the existing base-page sitemaps. The older 1,295-URL November 19 inventory predates vehicle consolidation and is not this cleanup's baseline.

## Verification scope

- All 536 current sitemap URLs returned 200, were self-canonical and lacked noindex. Every URL now has lastmod. The sitemap index and all four sub-sitemaps return valid XML; the index also records each child's latest known content date.
- Checked 579 distinct pages reachable from the sitemaps/navigation/footer/pagination plus 6 assistant query destinations: 585 internal destinations in total, all returning 200 after repairs. These are rendered server-side links, not every possible address a signed-in visitor could generate. Authenticated assistant content and the example-product-to-cart flow were also verified in the browser.
- All 577 canonical indexable pages in that crawl have a nonempty unique title, nonempty unique description and exactly one unique H1. Page-one titles and product identities are preserved; pagination descriptions and H1s identify their page number.
- Final crawl contains no links to the ten initial missing or redirected destinations. Internal links deliberately targeting noindex search/account pages are not treated as broken, and useful paginated shopping remains crawlable.
- Server-rendered assistant introduction, six examples linked to six actual current products, four visible FAQs and matching FAQPage JSON-LD are present for guests. Personalised AI calls still require sign-in. Real Crown example → product → ₦75,000 cart read-back passed; signed-in assistant shows one H1.
- 61 focused regression tests passed; preview compilation reported build OK. Final HTTP/metadata/link checks were run against the updated local preview, not the still-unpublished production version. Publish to deploy the regenerated sitemap behavior, redirects, links, content and metadata to https://caraccessories.ng.

## lastmod sources and limits

Product and article dates use their recorded database updated_at (article published_at only when updated_at is absent). The blog index uses the latest recorded article change. Static, category, collection, colour, delivery and model pages use documented, page/template-specific content revisions from project history. Their source file and revision are recorded in `seo-content-date-sources-2026-11-28.csv`; this is a content-history date, not the current build, request or sitemap generation time. The assistant's new content change is recorded on 28 November 2026. Unknown dates on future pages are omitted rather than invented.

Sitemap product/article sources paginate public reads to exhaustion and fail if a page fails, rather than serving a successful partial/empty sitemap. No new private permissions were introduced. Sitemap URLs remain dynamic: there is no checked-in XML snapshot to go stale.

## Redirects checked or added in this cleanup

| Old path | Final path | Action |
|---|---|---|
| `/car-mats` | `/car-floor-mats` | Existing 301; links repaired |
| `/floor-mats` | `/car-floor-mats` | Existing 301 |
| `/tpe-floor-mats` | `/collections/tpe-floor-mats` | Existing 301; links repaired |
| `/product/foreign-made-double-layer-car-cover` | `/product/car-cover-for-sedan` | Existing 301; links repaired |
| `/product/adexin-tyre-polish` | `/shop` | Existing 301; retired product removed from shopping snapshots |
| `/product/1kg-fire-extinguisher-usable-in` | `/product/1kg-fire-extinguisher-usable` | New exact-product 301 |
| `/product/toyota-highlander-2003-2018-7-seater-tpe-floor-mats-3-rows` | `/product/toyota-highlander-2003-2018-7-seater-tpe-floor-mats` | New exact-product 301 |
| `/product/toyota-highlander-7-seater-double-layer-floor-mats-3-rows` | `/product/toyota-highlander-7-seater-double-layer-floor-mats` | New exact-product 301 |

Three unavailable identities were unlinked instead of mapped to guessed replacements: the missing tinted-glass-permit guide was removed from the shared footer, and the missing named wireless-CarPlay screen and THINKCAR scanner were left as plain editorial text. No new redirect was invented for them.

The existing complete vehicle redirect list remains in `vehicle-redirects-2026-11-28.csv` (17,071 mappings from the preceding consolidation). Category/model/year and brand-only redirects are preserved, not recreated by this cleanup. The focused redirect CSV covers the eight destinations verified above, including three new exact-product redirects.

## Pages remaining below 300 words

Counts below measure server-rendered main-page text, including product names/labels, excluding navigation, footer, scripts and styling. They are a diagnostic threshold, not a Google minimum or a ranking guarantee. Signed-in interactive tools can show more text than their public state. No filler text was added merely to meet a number.

**29 canonical indexable pages remain below 300 words.**

| Page | Words |
|---|---:|
| `/about` | 216 |
| `/air-fresheners?page=2` | 275 |
| `/budget` | 7 |
| `/car-care` | 33 |
| `/car-electronics?page=4` | 94 |
| `/car-organizers` | 249 |
| `/cleaning-products` | 212 |
| `/comfort-accessories` | 200 |
| `/contact` | 189 |
| `/delivery` | 294 |
| `/exterior-accessories` | 229 |
| `/faq` | 282 |
| `/installations` | 266 |
| `/interior-accessories?page=2` | 251 |
| `/new-car` | 8 |
| `/phone-holders` | 28 |
| `/privacy` | 264 |
| `/return-policy` | 220 |
| `/safety-accessories` | 157 |
| `/seat-covers-by-colors` | 263 |
| `/seat-covers-by-colors/apricot-and-orange` | 206 |
| `/seat-covers-by-colors/black-and-brown` | 296 |
| `/seat-covers-by-colors/black-and-white` | 187 |
| `/seat-covers-by-colors/blue-and-black` | 181 |
| `/seat-covers-by-colors/pink-and-black` | 181 |
| `/shipping` | 249 |
| `/shop?page=16` | 206 |
| `/steering-covers` | 261 |
| `/vehicles` | 233 |

## Included inventories

- `seo-cleanup-pages-2026-11-28.csv`: all final crawl pages, status, title, description, H1, word count, robots, canonical and sitemap group.
- `seo-cleanup-redirects-2026-11-28.csv`: focused redirect list, including the three exact-product recoveries.
- `seo-cleanup-under-300-words-2026-11-28.csv`: complete short-page list.
- `seo-content-date-sources-2026-11-28.csv`: recorded page-history date provenance.
- `vehicle-redirects-2026-11-28.csv`: prior vehicle consolidation inventory, unchanged.
