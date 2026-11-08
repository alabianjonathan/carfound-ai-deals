# Shopping page review — 8 November 2026

## Updated URLs
- `/seat-covers/toyota-camry` and existing vehicle/year seat-cover pages: custom sets remain ahead of universal options, separated product sections, fixed-headrest restriction, catalogue comparison and tracked fit-check enquiry. Pagination now uses crawlable `?page=` links with page-specific titles and canonicals.
- `/car-floor-mats/toyota-camry`: catalogue comparison of year ranges, material/set details, price and optional fitting fee. Unspecified year bounds are explicitly left for confirmation.
- `/`: requested search title and direct seat-cover, floor-mat and vehicle shopping links beside the AI finder.
- `/seat-covers`, `/car-floor-mats`, `/car-electronics`: prominent vehicle/material/screen/installation destinations.
- `/android-car-stereo`: per-product comparison; Apple CarPlay, Android Auto and included reverse camera remain separate, confirmed-feature checks. Missing fees/features require WhatsApp confirmation.
- `/collections/tpe-floor-mats`: restored the documented canonical collection convention; `/tpe-floor-mats` permanently redirects here. Existing collection retained rather than duplicated.
- `/contact`: existing physical-store destination now supports Ikeja fitting bookings, directions, hours, real storefront photo and catalogue-backed Camry fitting fees.
- Existing seat-cover, mat, Camry and CarPlay/Android guides: contextual shopping links rendered by the shared article page; no article URLs renamed.

## Confirmed facts
Both listed Camry custom sets cost ₦160,000 and have a separate ₦5,000 installation fee. Compatibility rows specify 2012–2017 with non-removable rear headrests. Material, neck-pillow inclusion and five-seat set details come from each product's own features, not a shared assumption.

## Checks performed
- Twelve routes rendered successfully with a heading and metadata; desktop plus 390px and 768px layouts showed no page-wide horizontal overflow. Wide comparisons scroll inside their own region.
- Fitment selector checked vehicle-listed and universal products. Year selection reached 2012 with both custom sets; 2011 did not display those sets.
- Page-two navigation and reload preserved the page URL and title; product discovery links rendered as anchors.
- Three actual product pages matched their visible prices to Product/Offer JSON-LD, NGN currency and in-stock availability.
- TPE legacy redirect, canonical collection and sitemap inclusion checked; Camry category and contact sitemap entries checked.
- Fit-check enquiry link included year, trim and front/rear seat-photo requests. Captured tracking payload contained landing path, category label and source, with no phone number or message content. Capture intercepted the endpoint, so this did not verify a new event reading back in admin.
- Nine comparison/retired-content/product-redirect tests passed; preview reported build OK and browser checks reported no runtime errors.

## Pending confirmation or evidence
- No verified installation-photo collection was available: product images are not labelled as installation photographs. The contact page uses the real storefront photo only.
- Android-screen installation/adapters/camera inclusion and unconfirmed phone features require store confirmation; no fee or capability was invented.
- Review overlapping model/year accessory URLs, Crown colour variants and competing Carfanzy.com pages using Search Console page/query evidence before any new consolidation. No new evidence was retrieved for these consolidation decisions in this task, and their URLs were retained.
- Publishing is required before these changes reach the live domain. Real WhatsApp conversation completion and actual appointment availability remain outside the browser verification.