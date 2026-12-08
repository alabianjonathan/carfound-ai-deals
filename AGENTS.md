<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

TPE mats use a curated collection at `/collections/tpe-floor-mats`; `/tpe-floor-mats` redirects permanently to avoid duplicate indexable pages and accidental category-slug collisions.
- Share retired detail-page slug sets between route redirects and sitemap exclusions; why: avoid submitting redirected URLs as indexable content. Sitemap source failures must propagate rather than produce an empty successful sitemap.
- Keep confirmed renamed product mappings in a browser-safe module with concrete redirect tests; why: recover old product links without broad redirects or invented replacements.
- Catalogue snapshot is cached in memory 5 min fresh, then served stale while one background refresh runs (up to 30 min); why: full-catalogue reloads were the top database load.
- Model pages ship only rendered cards (cardItem: max 12 vehicle-specific, 8 universal add-ons), category tiles to /{category}?vehicle={make-model} (noindex, canonical plain category), server-computed FAQs, and refetch per year; the header seat-cover picker targets /seat-covers?vehicle=; why: light pages without duplicate indexable URLs.
- Rank seat-cover options by stored vehicle seating capacity within each fitment group before deterministic per-car ordering; why: surface relevant row coverage without changing compatibility claims.
- Keep structured store address and regular opening hours in the shared BUSINESS SEO constant; why: avoid conflicting search-visible contact details across pages.
- Derive Android-stereo collection search prices from its existing loader data in the shared collection head helper; why: keep both URL variants consistent without stale price claims or duplicate metadata plumbing.
- Keep phone installation manifest-only with shared head metadata and local icons, without an app-shell service worker; why: support iOS and Android home-screen launches without stale preview caches or unrequested offline behavior.
- Render the install banner only below the tablet breakpoint and outside installed standalone mode, using browser install prompts when available and platform-specific instructions otherwise; why: offer phone installation without desktop clutter or false automatic-install claims.

- Render shopping comparisons through browser-safe catalogue fact extraction and local model-section expansion; why: retain current fitment and pricing without duplicate filtered URLs.
- Gift discovery uses browser-safe catalogue filters; checkout saves session-scoped order snapshots after fresh stock/price checks, with admin-only order/enquiry reads and separate recipient packing slips; why: preserve gift details without exposing purchaser information or promising unconfigured bundles.
- Gift combos come from available catalogue items, unique per combo kind and across results, within budget, added via the multi-item cart action; why: no invented bundles.
- Gift filters use shared numeric query normalization, clean canonical and noindex on material filters; why: shareable budgets without duplicate indexing.
- Combo swaps are validated by the shared helper (budget, stock, fitment, types, other combos) and reset on filter change; why: consistent no-repeat carts.
- Paid recommendations require server-verified user authentication; public recommendation pages mount their request-making children only after sign-in, while ordinary shopping remains public; why: prevent anonymous paid AI calls without breaking guest checkout.
- Generate access-bearing cart tokens through the browser-safe Web Crypto helper and fail closed without secure randomness; why: prevent predictable session access and regression in fallback browsers.
- Public settings use an explicit display/contact/SEO key allowlist; public bundle items require an active bundle and product tags/compatibility require an active product; why: hide private settings and unpublished catalogue relationships while retaining guest shopping.
- Installations are admin-managed visible-only records with genuine optimised covers and one click-to-load player; why: factual content, no social-player load.
- Installation service pages share browser-safe content in installation-services.ts and one page component, reusing the click-to-load gallery filtered by category; why: unique per-service copy without duplicate video/booking code or invented fees.
- Installation pages reuse InstallationLayout (genuine photos, FAQs, booking, six-item gallery steps); why: consistent designs without video traffic on load.
- Keep merchant return and delivery limits in the browser-safe store-policy module and test emitted search data; why: prevent search listings from contradicting confirmed store policies.
- Product search data uses only recorded brands and never treats a store SKU as a manufacturer part number; why: avoid invented product identifiers.
- Shared page metadata emits social image tags only for an explicitly supplied absolute HTTPS image; why: prevent unrelated fallback images on content pages.
- Repair editorial titles only through exact slug-and-malformed-title matches; why: leave future admin corrections and effective existing wording untouched.
- Apply shared pagination title suffixes without rewriting page-one titles; why: distinguish deeper listings while preserving search intent.
- Keep country rejection in the tested geo-block helper before bot exemptions; why: blocked regions must not bypass access rules through crawler user agents.

- Share model-specific eligibility, legacy URL resolution and category grouping in vehicle-consolidation.ts; apply redirects in request middleware and client loaders, and use exact-model eligibility for sitemap/navigation/robots; why: avoid mismatched indexing or redirect targets.
- Use model-specific eligibility to suppress thin-page year controls, ranges and saved year preferences, and redirect year queries to the model-only address; why: prevent reintroducing thin year variants while retaining catalogue fitment facts.
- Redirect recorded brand-only legacy addresses to matching anchored sections of /vehicles in middleware and client loaders; why: recover old brand links without adding duplicate brand shopping pages.
- Reviews are pending on submission; private WebP photos receive signed URLs only through approved public reads or authenticated admin moderation; why: never publish unapproved customer photos.
- Use shared effectivePrice/saleIsActive across catalogue, checkout, feeds and UI, with deadline-triggered re-renders; undated lower prices remain current prices without discount claims; why: preserve genuine prices and expire only confirmed sales.
- Resolve editorial price, installation and basket tokens through explicit catalogue selectors; retain budgets as numbers; why: avoid stale price claims or guessed product replacements.
- Defer GTM and OneSignal until interaction or ten seconds; keep GTM startup event before loading; why: reduce first-load traffic without breaking page-view triggers.
- Sitemap dates use recorded row or page-content revisions, never generation time; public sources paginate and propagate failures; why: truthful, complete indexing.
- Public assistant guidance loads only catalogue facts; personalised request-making children remain auth-gated; why: useful crawlable content without anonymous paid calls.
- Repair editorial links through exact verified mappings, unlink unavailable identities, and omit retired products from catalogue snapshots; why: direct links without invented replacements.
- Lists send lean-product.ts shapes: shop/category paginate 24 server-side, home carousels 8 without repeats; why: small mobile HTML.
- pageMeta caps titles 60/descriptions 155 via seo-limits.ts; product titles "[short base], [variant] — ₦price": shorten the base, never drop the variant (bracketed numeric codes kept); why: unique, consistent snippets.
- /new-car and /budget SSR intro, public catalogue picks and FAQs; only AI picks need sign-in; why: crawlable without anonymous paid calls.
- Model page header photo is admin-chosen (vehicle_models.hero_installation_id), never auto-picked; why: avoid screenshots with price or text overlays.
- The site runs fully static: public reads come from src/data/static-db.json through static-db.server.ts (publicClient/supabaseAdmin shims), images live in CDN assets, cart is browser-only, and checkout/reservations/enquiries/reviews hand off to WhatsApp; admin, sign-in and AI picks are removed. Content changes mean editing the JSON and republishing; why: stop daily database compute charges.
