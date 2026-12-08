# Fully static CarAccessories.ng

Goal: the live site runs with no database calls, so the backend can be paused and stop charging daily.

## What visitors keep
- Every shop, category, product, vehicle, collection, gift-combo, article and installation page, with the same addresses, prices and SEO.
- Search, filters, gift combos and the cart (kept in the visitor's browser).
- Ordering by WhatsApp: checkout sends the cart, delivery choice and details as a pre-filled WhatsApp message to 0816 738 6753.
- Sitemap, product feed, redirects and country blocking.

## What is removed
- /admin (product editing, uploads, orders, enquiries, review moderation, install-banner stats).
- Sign-in and the personalised AI recommendations on /assistant, /new-car and /budget (the public guide content on those pages stays).
- Saved orders and order-confirmation pages; review submission (approved reviews already published are kept as static content).
- Live price/stock changes: updating a price means asking me to edit the files and republish.

## Steps
1. Export all live content (products, compatibility, collections, articles, installations, vehicle models, settings, approved reviews) into data files in the project.
2. Point the catalogue, blog, installation and settings loaders at those files instead of the database.
3. Replace checkout with the WhatsApp order message; remove order confirmation.
4. Remove admin, sign-in and AI recommendation features; keep their public content; redirect /admin and /auth to the homepage.
5. Remove the remaining database code and verify every page and the sitemap load with the backend switched off.
6. After you publish and confirm, pause the backend (data is kept, so it can be restored later).

## Technical details
- JSON snapshots under src/data/, loaded through the existing catalogue/snapshot helpers so page components stay unchanged.
- Product images already on storage/CDN: copy any database-storage images into CDN assets so they survive a pause.
- Tests updated for the new checkout message; crawl of all sitemap URLs before and after.
