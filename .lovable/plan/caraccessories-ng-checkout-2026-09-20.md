# CarAccessories.ng checkout

## What will be built
- Add a dedicated `/checkout` page inspired by the reference: a focused two-column checkout on desktop and a single-column flow on mobile.
- Keep `/cart` as the basket and add a clear “Proceed to checkout” action.
- Collect guest customer details: first name, last name, email, and Nigerian phone number.
- Let shoppers choose home delivery or pickup from Carfanzy Accessories at 98 Awolowo Way, Ikeja.
- Show live cart products, quantity controls, subtotals, and order total in a sticky summary.
- Send the complete order, customer details, delivery choice, and instructions to the existing Carfanzy WhatsApp order flow.
- Include optional referral source and delivery instructions, plus clear stock, fitment, delivery, and payment confirmation wording.

## Visual direction
- Preserve CarAccessories.ng’s white, near-black, orange, and Manrope design system.
- Borrow the reference’s hierarchy and compact checkout structure without copying its branding, payment claims, addresses, or account controls.
- Use familiar icons, accessible form labels, strong selected states, and mobile-safe layouts.

## Technical details
- Reuse the existing cart state and quantity mutations; no product, database, SEO, AI, or cart-storage changes.
- Add route-specific metadata for `/checkout` and mark it `noindex`.
- Validate required details before opening WhatsApp and keep order analytics on the existing checkout tracking path.
- Verify populated and empty-cart states at desktop and mobile widths.
