# Protect paid shopping recommendations

## Confirmed issue
The public recommendations service can invoke paid AI both when interpreting a question and when explaining products. Existing traffic protection does not verify a shopper’s permission to use paid AI.

## Proposed fix requiring approval
- Require email/password sign-in before generating recommendations in the AI shopper, Budget shopper and New car starter-pack tools.
- Keep the three pages publicly viewable, with a clear sign-in invitation instead of automatic requests or generic errors for guests.
- Preserve ordinary catalogue browsing, Car Gifts, cart and guest checkout without sign-in.
- Change only the selected security finding. Leave every other finding and status untouched.

## Technical details
- Add `requireSupabaseAuth` to `getRecommendations` before any catalogue processing or paid calls. Use the existing bearer middleware in `src/start.ts`.
- Gate the three client callers on verified sign-in state; do not move public SEO loaders into protected flows.
- Keep both AI parsing and AI explanations behind the same server-side authorization boundary, including requests without a prompt.
- Test anonymous and invalid-token rejection before paid work, signed-in recommendations, and the unchanged guest shopping flow.
- After implementation and verification, mark only the selected finding as fixed using the security finding management tool and commit the changes.

## Trade-off
Guests will need an account to use these three recommendation tools. This changes the current shopping experience, so implementation awaits your approval.

## Current status
Fixed: 0 selected issues. Remaining: 1 selected issue pending approval. No application code or finding statuses have been changed.