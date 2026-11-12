# Selected security fixes

## Scope
Review and update only the ten selected findings. Keep guest shopping, vehicle selection, and administrator editing working.

## Changes
- Verify the shopping-token fix already present and add regression coverage for its secure fallback and refusal to use insecure randomness.
- Limit public settings reads to the existing, explicitly public display/contact/search settings. Future private settings remain hidden; administrators retain access.
- Restrict public bundle-item reads to active bundles, and product tag/compatibility reads to active products.
- Preserve public categories, vehicle makes/models/years, and recommendation tag definitions: these are non-sensitive storefront reference data. Mark those selected scanner warnings as not applicable rather than breaking public shopping.

## Verification
Test secure token generation, inspect the applied access rules, and check guest catalogue/cart behaviour. Update only the selected finding statuses and commit the changes.

## Technical details
Apply targeted policy changes through a database migration, retaining existing administrator policies. No campaigns, conversion tracking, unrelated findings, or catalogue content changes.