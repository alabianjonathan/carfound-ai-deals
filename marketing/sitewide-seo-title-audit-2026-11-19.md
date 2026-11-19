# CarAccessories.ng — Sitewide SEO Title Audit
**Audit date: 19 November 2026. Status: approved targeted corrections applied and verified; awaiting publication.**

## Coverage and exact totals
- **1,713 distinct requested addresses audited**: all **1,295 sitemap URLs** plus **418 route-derived addresses** (396 additional supported vehicle-year pages and 22 pagination/filter/private/legacy samples).
- **1,691 clean public content pages inspected**, including the gift page after following its redirect. These comprise 317 products, 117 articles plus the blog index, 622 make/model/year pages, category×vehicle pages, collections, service pages and informational pages.
- **1,565 titles already use the exact topic-first `| CarAccessories.ng` suffix** and are unique on clean content pages.
- **0 brand-first titles**. Honda Accord's title is already correct; do not rewrite it.
- **0 missing titles and 0 duplicate titles on clean public content pages.** Five article titles contain a visibly truncated brand suffix. Two sampled indexable pagination URLs reuse page-one titles.
- **0 missing or duplicate descriptions on clean content pages; 0 descriptions selected for rewriting.** Existing descriptions contain page-specific content. This does not claim an exhaustive factual review of every sentence or current ranking effectiveness.
- **1 clean-page canonical/discoverability inconsistency**: Car Gifts. Three sampled gift filters also point to the same redirecting canonical; this is one shared issue, not four distinct root causes.
- **3 pages lack an H1 in server-rendered HTML** because the recommendation sign-in gate initially renders only “Checking sign-in…”. Their titles and descriptions exist.
- All 317 product pages emit Product and Offer data. No malformed JSON-LD found. No clean content page returns `noindex`.

The sitemap's gift URL returns 307; the other 1,294 sitemap addresses return 200. Of 418 extras: 407 return 200, six 307, three existing 301 and two intentional 410. Redirects were followed for gift, assistant and legacy-hub investigation. These are HTTP/source checks, not a Google index inventory.

## Findings, proposed corrections and reasons

### 1. Preserve Honda Accord and effective existing metadata
`https://caraccessories.ng/honda-accord-accessories`
- HTML title and Open Graph title: **Honda Accord Accessories in Nigeria | CarAccessories.ng**.
- H1: **Honda Accord Accessories in Nigeria**.
- Internal anchor: **Honda Accord accessories**.
- Breadcrumb/ItemList names describe the vehicle naturally; Organization/WebSite names identify CarAccessories.ng.
- `pageMeta` passes through the supplied title; it does **not** prepend the brand. Admin text overrides and selected page-specific title functions exist, but no automatic brand-first formatter was found.
- Both Googlebot and OAI-SearchBot requests to the live URL returned 200 with the correct title. A default Python client received 403 under existing scraper protection; that is not evidence that these crawlers are blocked.
**Action: none.** Google's displayed search title may differ from HTML. Its exact rewriting cause is not established by this audit, and no search-result or ranking improvement is promised. Keep truthful structured names; do not manipulate them to force a display format.

### 2. Repair five concretely truncated article title suffixes
Preserve each existing keyword topic, correcting the malformed stored title at rendering time rather than rewriting every article or changing URLs.

| Exact URL | Before | Proposed after |
|---|---|---|
| https://caraccessories.ng/blog/cost-to-kit-out-a-new-car-in-nigeria | How Much Does It Cost to Kit Out a New Car in Nigeria? A Real-Pri \| Ca | How Much Does It Cost to Kit Out a New Car in Nigeria? A Real-Price Breakdown \| CarAccessories.ng |
| https://caraccessories.ng/blog/family-car-organisation-accessories-for-school-runs-and-weekend-trips | Car Accessories for Families and New Parents in Nigeria \| CarAccessori | Car Accessories for Families and New Parents in Nigeria \| CarAccessories.ng |
| https://caraccessories.ng/blog/first-car-accessories-new-car-owners-must-have | The First Car Accessories New Car Owners Must Have in Nigeria \| CarAcc | The First Car Accessories New Car Owners Must Have in Nigeria \| CarAccessories.ng |
| https://caraccessories.ng/blog/how-to-know-if-a-car-accessory-will-fit-your-car | How to Choose Car Accessories That Fit Your Vehicle in Nigeria \| CarAc | How to Choose Car Accessories That Fit Your Vehicle in Nigeria \| CarAccessories.ng |
| https://caraccessories.ng/blog/reverse-camera-vs-parking-sensors-which-upgrade-suits-your-car | Car Accessories That Make Parking Easier in Nigeria \| CarAccessories.n | Car Accessories That Make Parking Easier in Nigeria \| CarAccessories.ng |

Long, accurate titles are preferable to erasing identifying information. The first proposal restores its full recorded article topic. No blanket length clamp.

### 3. Simplify the unusually double-branded installation hub title
- URL: `https://caraccessories.ng/installations`
- Before: **Car Accessory Installations in Lagos | Carfanzy — CarAccessories.ng**.
- Proposed: **Car Accessories Installation in Lagos | CarAccessories.ng**.
- Keep genuine Carfanzy credit, H1, layout, descriptions, pictures and booking unchanged; align this page's social title with its corrected search title. Preserve accurate service-specific titles on both installation detail pages unless separately requested.

### 4. Car Gifts canonical and query handling
- Clean route: `https://caraccessories.ng/car-accessories-gifts`.
- Existing title: **Car Accessories Gifts in Nigeria | CarAccessories.ng** — preserve.
- Existing description targets gifts, occasions and budget naturally — preserve. Its different social title is intentional, not an SEO error.
- Current sitemap/canonical: `https://caraccessories.ng/car-accessories-gifts/`.
- Server currently normalises both clean forms to `/car-accessories-gifts?budget=all&occasion=all&group=all`; numeric budgets serialise as quoted strings. Canonical points back to a URL that redirects.
- Proposed: return 200 for the existing no-slash clean route without serialising unused defaults; self-reference it consistently in canonical, og:url, CollectionPage/Breadcrumb URLs and the existing sitemap entry. Keep all existing route paths working; add no redirects, delete no pages and do not alter router-wide slash handling.
- Distinct budget/occasion/group filters provide the same collection intent, not distinct editorial landing pages. Keep one clean canonical; add `noindex,follow` only to materially filtered combinations. Preserve browser history, sharing, budget controls and combo/cart logic. Do not add filters to the sitemap.
- Samples: `https://caraccessories.ng/car-accessories-gifts/?budget=20000`, `https://caraccessories.ng/car-accessories-gifts/?budget=150000&occasion=Birthday`, `https://caraccessories.ng/car-accessories-gifts/?group=care`.

### 5. Paginated title uniqueness
- `https://caraccessories.ng/collections/tpe-floor-mats?page=2`: currently repeats **TPE Car Floor Mats in Nigeria | ₦45,000 & ₦70,000 Sets** from page one.
- `https://caraccessories.ng/seat-covers-by-colors/pure-black?page=2`: currently repeats **Pure Black Car Seat Covers in Nigeria — Prices in Naira | CarAccessories.ng**.
- Proposed: add **— Page 2** before an existing final brand suffix (or at the end when no suffix exists). Apply to the shared collection/colour pagination patterns; preserve all page-one text, self-referencing page canonicals and crawlable pagination.
- Shop, category and vehicle-category page-two titles already distinguish pages; preserve their wording.

### 6. Public recommendation headings without weakening sign-in security
Exact URLs: `https://caraccessories.ng/assistant`, `https://caraccessories.ng/budget`, `https://caraccessories.ng/new-car`.
Proposed: render a service-specific H1 in loading and signed-out access states, with one H1 in each state. Preserve the signed-in child headings. Keep paid recommendations unmounted before sign-in and server-verified authentication unchanged. Do not call paid AI during SEO tests.

### 7. Breadcrumb completeness
Visible breadcrumbs on `https://caraccessories.ng/seat-cover-installation` and `https://caraccessories.ng/floor-mat-installation` have no corresponding BreadcrumbList. Proposed: add accurate Home → Installations → service breadcrumbs to those two heads and Home → Installations to the hub. Preserve existing FAQ markup. Homepage does not need breadcrumb markup; do not invent breadcrumbs for unstructured tools.

## Titles not rewritten merely for consistency
Of 1,691 clean pages, 126 do not end with the preferred pipe suffix; five are truncated article titles, one is the double-branded hub and the remaining 120 are accurate titles with another separator or no brand (including the permitted descriptive homepage). 117 titles lack the full brand anywhere, including 86 articles, but omission alone is not an error. There are 342 titles over 70 characters: this is a possible display truncation warning, not grounds for deleting product model/year/colour/size identity. No product-title changes, price changes or broad article retitling proposed. The attached inventory lists every exact URL/title/description and source group.

## Other checks and limits
- XML sitemap source uses row-specific updated_at/published_at for lastmod, not today's date. Keep this behavior. The focused sitemap intentionally omits older/non-featured years; all 396 omitted supported years were still audited through actual route rules and recorded model ranges. Do not automatically expand the sitemap.
- Model/year, category×vehicle and product pages retain self-referencing canonicals. Year-query Honda Accord variant canonicalises to the model hub; dedicated year URLs already exist.
- Existing category/collection aliases and retired tyre 301/410 handling were preserved and sampled; no new redirects proposed.
- Filtered shop search/sort samples already carry `noindex,follow`; gifts are the remaining query-policy refinement.
- robots.txt explicitly permits Googlebot and OAI-SearchBot. Live Honda requests with both agents returned 200. This does not establish access from every IP/country; existing CN/HK restrictions remain outside this request.
- Key internal shopping/service links were inspected in rendered HTML. The audit inventories anchors, not a recursive external-link health check.
- Phone checks at 390×844 on gifts, seat covers and seat-cover installation show one visible H1 and no horizontal overflow. Desktop key pages verified at 1280×1800. No design changes.
- The three public recommendation pages share a generic signed-out H1 after hydration; server HTML lacks it. Signed-in recommendation generation was not run during this read-only audit.
- Search Console indexing/rankings were not retrieved; no current ranking or indexing conclusions are inferred from metadata or earlier reports.
- Fresh SEO Review foundations: nine passing findings across current lint/http/metadata scanners. Older full-content results are stale and not used as current evidence.

## Tests and build status
**13 existing tests passed** across SEO facts, store policies, retired sitemap exclusions, confirmed product redirects and installation service facts. The existing all-URL SEO command needs two audit-tool corrections: nested sitemap fetches currently use production rather than BASE_URL, and it incorrectly requires a social image on every page despite the project's intentional no-image policy. Correct it to permit paired omissions, preserve image validation when supplied, and distinguish intentionally different gifts social copy from missing metadata. Add targeted URL/canonical policy tests; do not assert copy/styling snapshots.
No production build was manually run: the platform runs its production checks after source changes. No website source changes have been applied at this audit stage, and no build success is claimed for proposed changes.

## Proposed implementation files (not yet modified)
- src/lib/blog-title-repairs.ts (new narrow mapping for the five malformed titles)
- src/routes/blog.$slug.tsx
- src/routes/installations.tsx
- src/routes/car-accessories-gifts.tsx
- src/lib/gift-search.ts and gift-search.test.ts (shared clean query/indexing policy)
- src/lib/sitemap-urls.server.ts (existing gifts entry only)
- src/routes/collections.$slug.tsx
- src/routes/seat-covers-by-colors.$color.tsx
- src/components/site/RecommendationAccess.tsx
- src/routes/assistant.tsx, budget.tsx, new-car.tsx (pass contextual access headings)
- src/routes/seat-cover-installation.tsx, floor-mat-installation.tsx
- scripts/check-seo-meta.ts (fix the existing check's assumptions)
- AGENTS.md, roadmap.md (implementation rules/status)

## Files changed for this audit
Only this report, its CSV inventory, roadmap.md and the approval plan; a lasting title-preservation preference was recorded in project memory. No website design, prices, products, indexed paths or metadata changed.

## Next step
Publish once to update the live site's metadata. Google may still choose its own displayed titles. The audit baseline and proposals above are retained as the before-change record.

## Approved implementation and verification
- Corrected only the five known malformed article titles, the installation hub title, collection/colour page-two titles, gift canonical/query policy, contextual recommendation access headings and installation breadcrumbs.
- Preserved Honda Accord, product identities, all meta descriptions, prices, fitment, designs, route paths and existing redirects. No new share images or campaigns were created.
- The complete post-change sitemap crawl returns **200 for all 1,295 URLs**. The updated SEO checker reports **1,295 passed, 0 failed**, with 348 non-failing warnings (including long titles and intentionally distinct social wording) and 317 distinct checked share images.
- Rechecked all **418 additional addresses**: 408 return 200, five 307, three 301 and two intentional 410. Clean gifts now return 200 directly, without unused defaults. The existing trailing-slash form still normalises through the router; canonical, social URL, JSON-LD and sitemap use the no-slash clean route.
- Verified every repaired article title, both sampled page-two titles, one server-rendered H1 on each public recommendation page, and breadcrumbs plus existing FAQ markup on both installation service pages.
- Browser checks verified numeric gift budgets, filtered `noindex,follow`, history/back, refresh and a real four-item **₦20,000** combo added through **View Cart**, with all four items and total read back from the cart. Phone layouts at 390×844 show no horizontal overflow. No runtime errors were observed.
- **47 tests passed across seven files**, including three new gift query/indexing policy tests. The latest platform check reports **build OK**. Paid recommendation generation was not invoked; authentication gating remains intact.
- No new Search Console ranking claims are made. These changes reach the live domain only after publication.
