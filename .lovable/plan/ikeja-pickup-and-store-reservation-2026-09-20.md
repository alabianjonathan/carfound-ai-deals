# Ikeja Pickup and Store Reservation

## Goal
Turn online store interest into measurable reservations while keeping same-day pickup promises accurate.

## Shopper experience
- Add a **Pick Up Today in Ikeja** filter to the main shop and category listings.
- Show a clear pickup badge on eligible product cards and product pages.
- Add **Reserve Online, Inspect & Pay at Store** on eligible product pages.
- Open a short reservation form for name, phone, optional email, quantity, vehicle/fitment note, and intended visit date.
- Save the reservation first, then show a reference number, store address, and optional WhatsApp follow-up.
- State clearly that no payment is taken online and the store confirms the item is held before travel.

## Store operations
- Add a dedicated **Available for pickup today** switch to each product in the admin area; default it off so ordinary online stock never creates a false same-day promise.
- Add an admin **Reservations** page with customer, product, quantity, visit date, reference, source, created time, and status.
- Support statuses: New, Confirmed, Ready, Collected, Cancelled, and Expired.
- Allow staff to change status and filter the reservation list.

## Conversion tracking
- Record every submitted reservation in the database, including the product page and selected vehicle details when available.
- Keep WhatsApp as a follow-up channel rather than the only conversion record.
- Show reservation totals and status breakdowns in the admin view.

## Technical details
- Add `pickup_today_available` to products and a new `store_reservations` table with explicit grants, row-level security, validation, timestamps, and a human-readable unique reference.
- Public visitors can submit only through a validated server action; reservation records are not publicly readable.
- Admin reads and updates require the existing server-verified admin role.
- Extend catalogue reads, product types, product editing, and listing filters with the new pickup flag.
- Keep filtered URLs out of search indexing and preserve existing canonical pages.
- Verify desktop and mobile listing filters, successful reservation submission, admin status updates, and that non-eligible products never promise pickup today.

## Assumption
“Pick Up Today” is managed separately from general stock status because an item may be in stock but not physically present at the Ikeja store.
