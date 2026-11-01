# Roadmap
- [x] Sharpen seat-cover and floor-mat category/collection search titles and descriptions; verified all five rendered titles, descriptions, social tags and unchanged canonicals; awaiting publication
- [x] Pull October 1–28 Search Console performance (449 clicks / 22,041 impressions), update six existing shopping pages with real query phrases, verify metadata, product navigation and phone display; awaiting publication
- [x] Inspect Google homepage/seat-cover indexing and sitemap reports; remove redirected retired detail URLs from sitemaps and verify preview responses
- [ ] Audit all screenshot-affected URLs — awaits Page indexing CSV exports (Google’s API does not expose those report lists)
- [x] Check the visible redirect, missing tracker and discovered-article examples; preserve working redirects/410s and reconnect the verified TK303H tracker slug (pending publication)
- [x] Add and verify a mobile-only dismissible install banner with native Android prompt when available and iOS instructions; checked 320px fit, dismissal persistence and desktop hiding (native prompt simulated; real installation requires published site)
- [x] Add iOS and Android home-screen installation with existing branding; verified manifest, icons, iOS head links and no preview service worker (physical-device installation requires publishing)
- [x] Improve Android-stereo metadata with loader-derived prices and electronics fit checks/FAQs; verify search/social tags, canonical redirect, real product link and phone layout without changing catalogue data
- [x] Match website store address/landmarks, phone and Mon–Sat 9am–6pm hours; verify contact/about/FAQ/home pages
- [x] Correct selected CarAccessories.ng Google listing hours; website and phone already correct
- [ ] Correct Google listing street address — await confirmation of street and postal code because Google currently shows 96/98 and 300001
- [x] Remove the header’s “Shopping for:” prefix and verify its car picker opens personalised seat-cover pages
- [x] Personalise seat-cover pages by brand/model with colour/budget/fitment controls, real photos, year selection, model FAQs and verified shopping flows
- [x] Adapt all 40 uploaded blog topics into 22 new and 10 expanded Nigerian guides with real catalogue photos/prices; verify all articles, images, blog listing and sitemap in preview
- [ ] Verify the 32 Nigerian guides on the custom domain — blocked because site traffic protection returns 403 to the verification browser
- [x] Publish or consolidate all 50 requested SEO guides with real catalogue facts, relevant visuals, internal links, FAQs, and verification
- [x] AI: colour-aware ranking (exact "all black" before mixed-black seat covers)
- [x] Admin: auth + super-admin role, admin dashboard to create/edit/delete products
- [x] Add 4 new seat covers (Smiley Face grey ₦110k, cream ₦130k→₦115k; OMN-X01 ×2 pending price)
- [x] WP-style admin: sidebar dashboard, products, categories, AI tags, vehicles, blog posts (+ public /blog), site settings
- [x] SEO audit round: absolute sitemap in robots, /shop?category → 301 to clean URLs (+ noindex sort/search), count-free titles, 212 grounded product descriptions, "Road Safety Essential" labels with FRSC source link, Product/Offer shipping+return markup, sitewide Organization/OnlineStore, single-source product count
- [x] TPE + double-layer foot mats: 31 Jumia-sourced mats (price+image only, own copy), new vehicles Acura MDX, Kia Sportage, Honda Civic, Mercedes GLK, Lexus IS250
- [x] TPE mat range: ₦45,000 single-layer / ₦70,000 double-layer, four additional Jumia-referenced options and a dedicated TPE collection (old /tpe-floor-mats address redirects)
- [x] Android head units: 34 car-specific screens (Jumia image+price only, own copy) across Toyota, Lexus, Honda, Mercedes, Hyundai; new models Avalon, 4Runner, Matrix, ES330, GX470, ML-Class
- [x] Blog: 20 SEO articles (fitment, seat covers, mats, steering covers, jump starter/jack/inflator/extinguisher/emergency kit, breakdowns, heat, smells, phone holders, removable upgrades) with cover images, FAQ schema, GFM tables
- [x] Performance: isolate route loaders so homepage SSR does not preload unrelated admin, blog, tyre, product, delivery, or auth code
- [x] Performance: limit repeated homepage product cards, serve responsive catalogue images, use one high-priority listing image, and apply year-long caching to new public uploads
- [x] Checkout: branded guest details, delivery choice, cart summary, and WhatsApp order handoff
- [x] Retire tyre shopping and articles; permanently redirect old tyre URLs to /shop
## Programmatic SEO (vehicle × category) — DONE 2026-09-20
- /{cat}/{make}-{model}[-year] pages (src/routes/$cat.$veh.tsx + src/lib/vc*)
- Only indexable with ≥1 vehicle-specific product; thin combos 404; year pages only when year-bounded fitment
- Internal links: category pages "Shop by car", vehicle page category tiles → combo pages
- Combo URLs in sitemap-categories.xml (836 URLs total)
- Seat-cover pages cover popular cars and SUVs using clearly labelled universal-fit stock when no exact-fit cover exists
## Completed 2026-09-20
- [x] Add Ikeja same-day pickup filtering and captured Reserve, Inspect & Pay at Store workflow
## Remaining from the blueprint (not requested yet)
- Bundles, photo fitment upload, SEO admin dashboard
