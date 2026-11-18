# Website SEO, AI visibility and customer experience review

Reviewed 18 November 2026. Scope: public CarAccessories.ng and Carfanzy.com pages, existing current-project code, safe corrections without rebuilding or changing catalogue data.

## Confirmed issues and completed corrections

| Finding | Evidence | Result |
| --- | --- | --- |
| Live CarAccessories.ng still has 7-day returns, 2–3-day delivery and a supply-only installation FAQ | Public `/faq` and `/about` HTML | Previously confirmed 3-day returns and 1–2-day delivery already exist in project source. Installation FAQ now explicitly names professional installation at Carfanzy Accessories for eligible products and links to `/installations`. Publish to update the live site. |
| Closing times differ | CarAccessories.ng says 6pm; Carfanzy.com says 6:30pm | User confirmed **Monday–Saturday 9am–6:30pm WAT; Sunday closed**. Updated About, Contact, footer, seat-cover/air-freshener guidance and shared structured hours. |
| Relationship between sites is not sufficiently explicit | Both About pages reviewed | Current About page explains discovery/shopping assistance versus official shop sales/installation and links to `https://carfanzy.com/`. Reciprocal link requires access to that site's editor. |
| Product titles lose distinguishing suffixes | Two duplicate-title groups across seven products in live HTML | Removed fixed 70-character truncation. Verified all seven previously duplicated product titles are now distinct in preview. Long titles may still be shortened by Google, but retain complete product identity in HTML. |
| Product descriptions lose colour/model/year details | Six duplicated description groups in live product HTML | Product metadata now starts with the complete recorded product name and current price, followed by honest sizing/fitment guidance. No invented specifications or changed product descriptions/prices. |
| Search markup invents brand/manufacturer identifiers | Shared product schema substitutes the seller for missing brands and uses internal SKU as MPN | Removed fabricated brand fallback and MPN. Recorded SKU, actual brand, prices, stock and approved reviews remain. |
| Unsupported blanket stock promise | About/footer say all catalogue stock is in stock | Replaced with real-catalogue wording and explicit availability confirmation; retained actual product stock labels. |
| Installation discovery missing from footer | Existing menu includes installations, footer does not | Added installation-services link while preserving the menu and page layouts. |
| Default social images can be unrelated to a page | Shared metadata inserts a generic image when none is supplied | Only explicitly supplied absolute HTTPS images produce social image tags. No images created/replaced; no root-level image tags added. |

## Verified technical findings

- CarAccessories.ng sitemap: **1,295 distinct page URLs** across four successful child sitemaps: 17 pages, 843 categories/vehicle combinations, 317 products and 118 blog entries. No duplicate primary page URLs.
- Carfanzy.com sitemap: **195 distinct primary page URLs**, no duplicate primary page URLs. Image sitemap entries are legitimate images, not pages and not missing-canonical errors.
- Fetched **all 317 CarAccessories.ng product pages** and four main category pages: HTTP 200, one canonical each. Fetched **147 Carfanzy.com product pages**, all HTTP 200 with one canonical each. This does not establish every internal link is valid or every page is indexed.
- Carfanzy has a shared description across three differently coloured seven-seater seat covers; recommended product-name/colour-led descriptions in its editor.
- Actual Carfanzy About URL is `/about-us/`, not `/about`. `/installations` does not exist there. These were exploratory paths, not confirmed broken internal links; no redirects were invented.
- Both robots files allow public search crawling. CarAccessories.ng explicitly permits OAI-SearchBot and ChatGPT-User; Carfanzy permits them through its wildcard Allow rule.
- Requests using an OAI-SearchBot user agent returned HTTP 200 for both robots files and respective seat-cover pages. This checks one access path, not the identity of a real OpenAI crawler or all Cloudflare firewall settings.
- Existing country restrictions (China/Hong Kong) remain unchanged. Existing application crawler allowance remains unchanged. Cloudflare account rules/logs were unavailable, so full firewall verification remains uncompleted.
- Public HTML contains titles, product information and structured data without requiring shopping interaction. Existing category/product canonicals, catalogue URLs, redirects, prices and images remain unchanged.
- Stored SEO scanner results are stale; no current scanner verdict or ranking/traffic improvement is claimed.
- Empty alternative text on decorative thumbnail images is not counted as missing descriptive product text. Installation covers have genuine descriptive text and decode correctly when scrolled into view.

## Testing completed

- **15 automated tests pass**: confirmed 3-day returns, 1–2-day delivery, 09:00–18:30 hours, genuine product brands/identifiers, real sale price and stock, no fake ratings, existing installation pagination, fees and comparison rules.
- Desktop: About, FAQ, Contact, seat covers, floor mats and installation pages return 200, have one canonical and no horizontal overflow.
- Actual catalogue product **All Black Leather Car Seat Cover** opened from seat covers, added to cart and read back through cart and checkout. Eight checkout inputs rendered; no order was submitted and no WhatsApp message/payment was sent.
- Phone viewport (390px): About, Contact, FAQ, installations, both service pages and populated checkout show no horizontal overflow. Existing floating WhatsApp remains present; full accessibility/conversion review remains recommended.
- Six initial installation-gallery covers decode with meaningful alt text after scrolling; no initial social-video embeds. Existing lazy video architecture retained.
- About's external official-site link and FAQ's installation link verified through the browser. WhatsApp enquiry links remain present on Contact, FAQ and all installation pages.
- No browser page errors in the checked flow. Latest preview build reports `build OK`.
- No field Core Web Vitals/Lighthouse measurement was taken; page loading checks do not establish mobile performance scores or real-user LCP/INP/CLS. Existing responsive images and caching remain intact.

## Files/pages modified

`src/routes/about.tsx`, `src/routes/faq.tsx`, `src/routes/contact.tsx`, `src/routes/$slug.tsx` (category guidance), `src/routes/product.$slug.tsx`, `src/components/site/Footer.tsx`, `src/lib/seo.ts`, `src/lib/store-policy.test.ts`, new `src/lib/seo-facts.test.ts`, `AGENTS.md`, `roadmap.md` and this report. Confirmed business hours/brand relationship saved to project memory.

## Remaining decisions and recommendations

1. **Publish CarAccessories.ng**: corrections only reach the live domain after publishing. No publication was performed automatically.
2. **Carfanzy.com editing access**: not among accessible editable projects. Its code/navigation/checkout were not changed. Add reciprocal About link, distinguish brands from product categories, add installation links to the existing CarAccessories.ng service pages, and improve the three duplicated product descriptions in its own editor.
3. **Do not consolidate sites yet**: keep independent self-canonicals. Carfanzy can emphasise physical-store sales, pickup and fitting; CarAccessories.ng can emphasise vehicle-specific discovery, comparisons and guides. Overlapping products can remain independent while genuinely different information is developed. Cross-site canonicals, noindex, deletion or redirects need explicit approval and page/query-level Search Console evidence; none added here.
4. **Remaining policy details**: both already agree on 3-day returns and 1–2-day delivery, but Carfanzy lists a 24-hour damaged-item notification window, additional exclusions and delivery measured after dispatch. Do not automatically copy these conditions; confirm intended differences before revising detailed policies or guaranteed cutoffs.
5. **Unrecorded installation facts**: floor-mat fitting fee and service durations still require real values; unlinked examples require verified installed product/model/year identification. No matching products or vehicles invented.
6. **Google Business hours**: website hours updated; external Google Business listing was not changed in this request and should also be checked against the new confirmation.
7. **Further technical work**: complete crawl of all 1,295 current-site pages and internal links; fetch live Search Console query/page overlap; inspect Cloudflare real-crawler logs; run field/lab mobile measurements and a full keyboard/accessibility review. No ranking, indexing or ChatGPT inclusion guarantee.
8. **No llms.txt changes**: user requested AI visibility, not an explicit llms.txt update. Existing file left unchanged.

SEO Review skill used to inspect existing scanner coverage; fresh public-site checks supplied current evidence because scanner results were stale.