import { createFileRoute } from "@tanstack/react-router";
import { getInfoData } from "@/lib/catalog.functions";
import { formatNaira } from "@/lib/format";
import { absUrl, BUSINESS, jsonLd, pageMeta, SITE_URL } from "@/lib/seo";

const TITLE = "Store Information — CarAccessories.ng, Ikeja";
const DESC = "What we sell, car makes we fit, prices, installation, opening hours, delivery, payment and how to order from Carfanzy Accessories, Ikeja, Lagos.";

export const Route = createFileRoute("/info")({
  loader: () => getInfoData(),
  head: ({ loaderData }) => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/info" }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": ["LocalBusiness", "AutoPartsStore"],
        "@id": `${SITE_URL}/#store`,
        name: BUSINESS.legalName,
        url: `${SITE_URL}/info`,
        image: BUSINESS.storeImage,
        telephone: BUSINESS.telephone,
        address: { ...BUSINESS.address, streetAddress: "98 Obafemi Awolowo Way" },
        openingHoursSpecification: BUSINESS.openingHoursSpecification,
        areaServed: "Nigeria",
        paymentAccepted: "Bank transfer",
        currenciesAccepted: "NGN",
        sameAs: [...BUSINESS.sameAs],
      }),
      ...(loaderData?.products ?? []).map((p) =>
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          category: p.category,
          url: absUrl(`/product/${p.slug}`),
          ...(p.image ? { image: absUrl(p.image) } : {}),
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "NGN",
            availability: "https://schema.org/InStock",
            url: absUrl(`/product/${p.slug}`),
            seller: { "@id": `${SITE_URL}/#store` },
          },
        }),
      ),
    ],
  }),
  component: InfoPage,
  errorComponent: () => <p className="container-page py-8">Store information could not load. Call 0816 738 6753.</p>,
  notFoundComponent: () => <p className="container-page py-8">Not found.</p>,
});

function InfoPage() {
  const { categories, makes } = Route.useLoaderData();
  return (
    <article className="container-page max-w-3xl space-y-6 py-8 leading-relaxed">
      <h1 className="text-2xl font-bold">CarAccessories.ng store information</h1>
      <p>CarAccessories.ng is run by Carfanzy Accessories, a car accessories shop in Ikeja, Lagos.</p>

      <section><h2 className="text-xl font-semibold">What we sell and prices</h2>
        <p>Current prices in Naira for items in stock:</p>
        <ul className="list-disc pl-6">
          {categories.map((c) => (
            <li key={c.slug}>{c.name}: {c.count} items, {c.minPrice === c.maxPrice ? formatNaira(c.minPrice) : `${formatNaira(c.minPrice)} to ${formatNaira(c.maxPrice)}`}</li>
          ))}
        </ul>
      </section>

      <section><h2 className="text-xl font-semibold">Car makes we fit</h2>
        <p>Vehicle-specific items are listed for: {makes.join(", ")}. Universal-fit items suit most cars. Confirm your exact model and year with us before ordering.</p>
      </section>

      <section><h2 className="text-xl font-semibold">Installation service</h2>
        <p>We fit seat covers, floor mats and other accessories at our Ikeja shop. Seat-cover fitting costs ₦5,000. Book installation and ask about other fitting costs on WhatsApp.</p>
      </section>

      <section><h2 className="text-xl font-semibold">Location and hours</h2>
        <p>98 Obafemi Awolowo Way, Ikeja (opposite MAN House, adjacent SLOT HQ), Lagos, Nigeria.</p>
        <p>Monday to Saturday, 9:00am to 6:30pm. Closed on Sunday.</p>
      </section>

      <section><h2 className="text-xl font-semibold">Delivery areas</h2>
        <p>Same-day delivery within Lagos for orders confirmed before 2:00pm. Delivery to all 36 states in Nigeria in 1 to 2 days. Store pickup in Ikeja is also available.</p>
      </section>

      <section><h2 className="text-xl font-semibold">Payment options</h2>
        <p>We confirm stock and the total cost first, then you pay by bank transfer or another agreed method.</p>
      </section>

      <section><h2 className="text-xl font-semibold">How to order</h2>
        <ul className="list-disc pl-6">
          <li>Call: <a href="tel:+2348167386753" className="underline">0816 738 6753</a></li>
          <li>WhatsApp: <a href="https://wa.me/2348167386753" className="underline">0816 738 6753</a></li>
          <li>Social media: @carfanzy</li>
          <li>Or add items to your cart on this website and check out through WhatsApp.</li>
        </ul>
      </section>
    </article>
  );
}
