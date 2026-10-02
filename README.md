# Car Accessory Finder

Build a clean, modern 2026 web app for CarAccessories.ng, an AI-powered car accessories shopping platform for Nigeria.

The main goal is simple:

Users tell us the car they drive, their budget, and what they want to improve, and CarAccessories.ng recommends the best matching accessories from our real product catalogue.

IMPORTANT:

Do not start with fake/demo products.

FIRST TASK — IMPORT REAL PRODUCTS

Use the existing publicly listed products on https://carfanzy.com as the initial product catalogue for CarAccessories.ng.

Collect/import as many publicly available Carfanzy products as possible, including:

- Product name

- Current price in NGN

- Sale price if available

- Product image

- Category

- Brand where available

- Product description

- Product URL/source URL

- Stock/availability where publicly available

- Vehicle compatibility where available

- Car make

- Car model

- Applicable model years where available

- Universal fit or vehicle-specific

Store all imported products in a structured database.

Do not hard-code only a few products.

The goal is to use the existing Carfanzy catalogue as the initial inventory database for CarAccessories.ng.

CarAccessories.ng must remain its own separate brand.

Carfanzy is only the initial source of product inventory.

IMPORTANT AI RULE:

The AI shopping assistant must recommend ONLY products that exist in our product database.

Never invent:

- Products

- Prices

- Stock

- Compatibility

If no suitable product exists, say so clearly.

CORE HOMEPAGE

Create a very clean homepage focused on the AI car accessories finder.

Main headline:

“Tell us your car. We’ll find what fits.”

Subheadline:

“Get smarter car accessory recommendations based on your vehicle, budget and lifestyle.”

Main car selector:

Make

Model

Year

Primary button:

“Find Accessories”

Also add an AI prompt box.

Example placeholder:

“I drive a 2020 Toyota Camry and have ₦100,000. What accessories should I buy?”

Show example prompts underneath such as:

“Best accessories for my Toyota Highlander”

“I just bought a Lexus RX350”

“Upgrade my Camry interior under ₦150,000”

“What safety accessories do I need?”

“Accessories for my Bolt car”

QUICK SHOPPING OPTIONS

Create quick buttons/cards for:

- Interior Upgrade

- Safety

- Comfort

- Cleaning

- Technology

- New Car Essentials

- Make My Car Look Premium

- Shop Within My Budget

AI SHOPPING ASSISTANT

The AI should use:

- Selected car

- Make

- Model

- Year

- User budget

- Product compatibility

- Product price

- Product category

- User goal

- Lifestyle/use case

Use cases should include:

- Personal car

- Family car

- Uber/Bolt

- Business vehicle

- New car owner

- Long-distance travel

- Luxury upgrade

- Safety upgrade

AI results should show real product cards containing:

- Product image

- Product name

- Price

- Compatibility

- Why the product is recommended

- Add to Cart button

Group recommendations where useful into:

Must Have

Interior

Safety

Comfort

Technology

Cleaning

Style

BUDGET SHOPPER

Allow users to select:

₦50,000

₦100,000

₦150,000

₦250,000

Custom Budget

The system should create the best possible accessory bundle without exceeding the selected budget.

Example:

User:

“I have ₦100,000 for my 2018 Toyota Camry.”

Return a recommended bundle using products that actually exist in the database.

Show:

- Products

- Individual prices

- Reason for recommendation

- Compatibility

- Total price

- Remaining budget

Add:

“Add All to Cart”

NEW CAR SHOPPER

Create a special option:

“I Just Bought a Car”

The user selects their vehicle.

Then recommend a starter pack grouped into:

Safety Essentials

Interior Protection

Comfort

Cleaning

Technology

Optional Upgrades

Prioritize important items first.

PRODUCT COMPATIBILITY

Every product page should include:

“Will this fit my car?”

Allow the user to select:

Make

Model

Year

Return one of:

✓ Fits your car

⚠ Universal fit — please confirm specifications

✕ Not compatible

Do not claim compatibility unless supported by product data.

VEHICLE PROFILE

After a user selects their car, remember it during their shopping session.

Display something like:

“Shopping for: 2020 Toyota Camry”

Allow them to change the vehicle anytime.

PRODUCT PAGES

Each product page should contain:

- Large product images

- Product title

- Price

- Sale price where available

- Description

- Compatibility

- Vehicle fitment

- Category

- Add to Cart

- Buy Now

- Related compatible accessories

- AI recommendation explanation

- “Will this fit my car?” checker

CATEGORIES

Create product categories such as:

Seat Covers

Car Mats

Steering Covers

Car Electronics

Car Care

Safety Accessories

Emergency Kits

Air Fresheners

Phone Holders

Interior Accessories

Exterior Accessories

Cleaning Products

Car Organizers

Comfort Accessories

SHOPPING CART

Create a simple shopping cart with:

Product

Quantity

Price

Subtotal

Remove

Total

Also support “Add Recommended Bundle to Cart”.

DESIGN

Use a very clean 2026 ecommerce design.

Brand:

CarAccessories.ng

Style:

- White background

- Near-black text

- Orange accent

- Minimal UI

- Premium automotive ecommerce feel

- Lots of whitespace

- Small clean rounded corners

- Modern product cards

- High-quality product photography

- Mobile-first

- Fast loading

- Avoid oversized hero images

- Avoid overly busy layouts

- Avoid excessive gradients

Make the vehicle selector and AI shopper the most important elements on the homepage.

Users should understand what CarAccessories.ng does within 5 seconds.

SEO

Build the website with strong SEO architecture.

Use server-side rendering where possible.

Create clean public URLs based on car make and model, for example:

/toyota-camry-accessories

/toyota-corolla-accessories

/toyota-highlander-accessories

/toyota-rav4-accessories

/lexus-rx350-accessories

/lexus-es350-accessories

/honda-accord-accessories

/mercedes-benz-c-class-accessories

Also prepare the architecture for URLs such as:

/toyota/camry/2020/accessories

These pages should be crawlable and useful even without interacting with the AI.

Each vehicle page should contain:

- Compatible products

- Popular accessories

- Recommended essentials

- FAQs

- Related models

Add proper:

- SEO titles

- Meta descriptions

- Canonical URLs

- Open Graph metadata

- XML sitemap

- robots.txt

- Product structured data

- Breadcrumb structured data

- FAQ structured data

Do not create thin AI-generated SEO pages.

Pages should be generated from real vehicle and product data.

DATABASE

Structure the database properly from the beginning.

Suggested main tables:

products

categories

vehicle_makes

vehicle_models

vehicle_years

product_vehicle_compatibility

recommendation_tags

shopping_sessions

carts

cart_items

Products should support fields such as:

id

name

slug

description

price

sale_price

image

category_id

source_url

stock_status

fitment_type

created_at

updated_at

Compatibility should not be stored only as plain text.

Use proper relationships between products and vehicles so the AI can accurately determine which products fit which cars.

STARTING VEHICLES

Initially prioritize common Nigerian vehicles including:

Toyota:

Camry

Corolla

Highlander

RAV4

Sienna

Venza

Prado

Lexus:

RX350

ES350

GX460

LX570

Honda:

Accord

CR-V

Pilot

Mercedes-Benz:

C-Class

E-Class

GLC

GLE

The architecture must allow more makes and models to be added later.

IMPORTANT DEVELOPMENT ORDER

Build in this order:

1. Set up the database structure.

2. Import the real publicly available Carfanzy product catalogue.

3. Organize products into categories.

4. Build vehicle make/model/year data.

5. Add product-to-vehicle compatibility.

6. Build the homepage.

7. Build vehicle selection.

8. Build product catalogue and product pages.

9. Build AI recommendations using only database products.

10. Build budget recommendations.

11. Build compatibility checker.

12. Build cart.

13. Build SEO vehicle landing pages.

14. Optimize mobile UX, performance and SEO.

The final product should feel less like a normal ecommerce store and more like an intelligent car accessories shopping assistant.

CarAccessories.ng should become the place a car owner visits after buying a car to discover exactly what accessories they should get.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://carfound-ai-deals.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/239b05f5-1168-41fd-a1d7-3f0420775be0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
