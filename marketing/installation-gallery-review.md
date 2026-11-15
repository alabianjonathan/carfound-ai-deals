# Real Carfanzy installations

## Delivered
- Homepage: three ordered featured installation cards after curated shopping lists; native phone scrolling, no automatic carousel.
- `/installations`: 23 original video links; confirmed categories and factual source-caption titles/model/year fields where available.
- `/admin/installations`: edit covers, alt descriptions, titles, model/year, category, description, product selections, source link, optional YouTube version, feature/order/visibility.
- Twenty genuine Instagram cover frames, WebP variants at 360 and up to 720 pixels; existing public asset flow, replaceable through existing administrator image storage. Typical large covers 34–84 KB; small variants 15–32 KB.
- YouTube player lazy-loaded into the existing accessible dialog after interaction; no autoplay; iframe removed on closing. Instagram/TikTok use original post links without embeds.
- Existing GTM dataLayer events: installation_video_click, installation_playback_request, installation_product_click, installation_upgrade_click. Payload contains record/product IDs only; WhatsApp taps also use existing enquiry tracking. Receipt/reporting inside Google Tag Manager is not verified or configured here.
- Unique search/social text, self-referencing canonical, navigation and page sitemap. No invented VideoObject.

## Checks passed
- 45 installation/gift/comparison tests; current preview build OK.
- 23 visible records, 11 floor-mat and two car-cover filter results; correct account-scoped Instagram URL retained.
- Zero YouTube/Instagram/TikTok/player requests before interaction; one iframe appears after click, disappears on Escape and returns focus.
- Twenty genuine covers decode successfully and preserve explicit 9:16 space; phone layouts have no horizontal page overflow.
- Authenticated administrator edits save and read back; temporary catalogue association opened the actual current product page and was then removed so no guessed association remains.
- Original-post links use new tabs with noopener/noreferrer. WhatsApp payload identifies the installation and requests shopper model/year.
- Existing gift combo → View Cart → checkout rendering passes. No order submitted and no actual WhatsApp message sent.

## Still needed / limitations
- Actual covers for TikTok videos 7686819112554597640 and 7670558272436325650, and YouTube short aSRovNmn5Uo. These currently show labelled neutral placeholders.
- Confirm any unlisted model/year and actual related catalogue products in admin. Product links only appear after verified selections; current prices are read from the catalogue.
- Some original social frames contain historical price captions. They were not invented or edited; provide alternate actual frames if those captions should not appear. Their captions are not used as current catalogue prices.
- Native upload/optimisation control implemented; source-frame retrieval and existing storage path verified, but manual upload of a replacement in the new editor has not been exercised.
- Physical-device keyboard/player behaviour, Google analytics receipt and completed WhatsApp messaging not verified.
- Publish to make the new pages and search descriptions available on the live domain.