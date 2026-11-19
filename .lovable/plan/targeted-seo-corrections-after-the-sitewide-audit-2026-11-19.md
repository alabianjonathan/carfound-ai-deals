# Targeted SEO corrections after the sitewide audit

## Audit results
- Audited **1,713 addresses**: all **1,295 sitemap URLs**, **396 additional supported vehicle-year URLs**, and **22 filter/pagination/private/legacy samples**.
- Inspected **1,691 clean public content pages**, including Car Gifts after following its redirect.
- **1,565 titles** already have the exact topic-first `| CarAccessories.ng` suffix; **zero brand-first, missing or duplicate clean-page titles**.
- **Five article titles** have truncated brand names; **two sampled pagination pages** reuse page-one titles.
- **Zero missing or duplicate clean-page descriptions**; preserve existing descriptions.
- **One shared gifts canonical/address inconsistency**; **three recommendation pages** lack a server-rendered H1.
- Honda Accord's HTML title, social title, H1 and anchors are already correct. Live Googlebot and OAI-SearchBot requests return 200; do not rewrite that page or manipulate structured names.

The full report and exact URL inventory are attached in chat. No website changes have been applied.

## Changes to implement
1. **Repair only the five malformed article titles** listed in the report, preserving their recorded topics and URLs. Leave accurate article/product titles alone, even if long or formatted with a different separator.
2. **Simplify the installation hub title** to “Car Accessories Installation in Lagos | CarAccessories.ng”; align its social title, retaining visible Carfanzy credit and the current design.
3. **Clean Car Gifts address handling** so the existing no-slash route returns 200 without adding unused filter defaults. Point its canonical, social URL, structured page URLs and existing sitemap entry to that clean route. Preserve all existing paths; add no redirects or router-wide slash changes. Give materially filtered combinations `noindex,follow` and one clean canonical; keep budgets, sharing, browser history and combos unchanged.
4. **Distinguish collection and colour pagination titles** with “— Page 2” (and subsequent page numbers), preserving all page-one text and self-referencing page canonicals.
5. **Provide one meaningful heading in recommendation loading/signed-out states** for AI Assistant, Budget Shopper and New Car Starter Pack. Keep existing signed-in headings and paid-call authentication protections unchanged.
6. **Add truthful breadcrumb search data** on the installation hub and both service pages, matching their visible hierarchy; keep FAQ data unchanged.

## Preserve
No redesign, product/price changes, deleted pages, indexed path changes, new redirects, cross-domain canonicals, blanket title rewrites, invented compatibility or fees, or sitemap expansion. Preserve the accurate seat-cover/floor-mat search intent and effective descriptions. Google can still select its own displayed search titles.

## Technical details
- Use a narrow browser-safe mapping for the five article title repairs; shared metadata must not globally prepend or rewrite branding.
- Keep gift-query normalisation and indexability in a small browser-safe helper with concrete tests; amend only the existing gift sitemap entry, retaining row-specific lastmod logic.
- Update the existing SEO-check script to fetch nested sitemaps through its selected target, accept intentionally omitted paired social images, and report intentional different social wording without treating it as an error. Preserve checks for supplied image validity, missing metadata, canonicals and duplicate titles.
- Record only new structural rules in AGENTS.md and update the roadmap.

## Verification and delivery
- Repeat the complete sitemap/route-derived rendered-title audit; confirm repaired titles, unchanged product identity/prices, unique pagination titles and correct gift canonicals/indexing.
- Run existing SEO/policy/redirect tests plus gift-query tests; check the platform's automatic production validation rather than manually running a build.
- Verify phone/desktop rendering and real gift-filter history, refresh and cart flow. Do not request paid recommendations merely to test metadata.
- Update the report with before/after examples, exact affected URLs, modified files and any remaining limits.
- Publish once afterwards to apply metadata changes to the live site; publication is separate from saving changes.