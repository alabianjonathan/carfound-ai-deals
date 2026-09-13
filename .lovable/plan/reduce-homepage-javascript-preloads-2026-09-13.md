# Reduce homepage JavaScript preloads

## Goal
Reduce the production homepage to fewer than 15 module preloads, with no admin or unrelated route chunks, while preserving server rendering, SEO, cart, authentication, and all existing routes.

## Changes
- Configure TanStack Router’s supported route splitting so route loaders and page components are isolated from the shared client entry instead of leaving unrelated route dependencies reachable from the homepage entry.
- Add a production preload dependency filter only if TanStack’s generated manifest still expands static route-reference dependencies into homepage preload tags; retain the entry, homepage, and genuinely shared runtime dependencies.
- Keep route definitions, SSR metadata, server loaders, and navigation behavior intact.
- Record this performance task in the project roadmap.

## Verification
- Build through the normal project harness and inspect the generated production homepage HTML.
- Confirm fewer than 15 `modulepreload` links and no admin, blog, tyre, product, delivery, or authentication route chunks.
- Check homepage SSR content and metadata, then test cart, AI assistant, product, tyre, delivery, authentication, and admin routing.
- Deploy, fetch `https://caraccessories.ng/`, and report the final live preload count and relevant cache headers.

## Hosting clarification
Explain the observed `cf-cache-status: BYPASS` based on live response headers and distinguish application-controlled cache headers from Lovable-managed Cloudflare edge rules.
