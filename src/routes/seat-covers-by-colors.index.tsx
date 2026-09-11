import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { getSeatColorHub } from "@/lib/seat-colors.functions";
import { breadcrumbLd, faqLd, jsonLd, pageMeta } from "@/lib/seo";
import ogImage from "@/assets/seat-covers-by-colour-og.jpg.asset.json";
import { formatNaira } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, SectionHeading } from "@/components/site/Shared";

const hubQuery = queryOptions({ queryKey: ["seat-color-hub"], queryFn: () => getSeatColorHub(), staleTime: 60_000 });

const FAQS = [
  { q: "Which car seat cover colour is best in Nigeria?", a: "Pure black and black-and-grey are the easiest to live with — they hide dust and everyday marks. Cream and beige look more executive but need regular cleaning. Two-tone sets (cream or beige faces with black sides) are the popular middle ground." },
  { q: "Do these seat covers fit my car?", a: "Most sets are universal five-seater covers: two front seats and the three-seat rear bench, full coverage. 7-seater SUV and Jeep sets are listed separately, and a few sets are custom-made for specific models such as the Toyota Camry." },
  { q: "How much do leather car seat covers cost in Nigeria?", a: "Crown leather sets start around ₦75,000, Nappa and Hongtu full-coverage leather sets are about ₦120,000, and 7-seater SUV sets are around ₦185,000. Every price shown comes from our live catalogue." },
];

export const Route = createFileRoute("/seat-covers-by-colors/")({
  loader: async ({ context }) => ({ entries: await context.queryClient.ensureQueryData(hubQuery) }),
  head: () => ({
    ...pageMeta({
      title: "Car Seat Covers by Colour in Nigeria | CarAccessories.ng",
      description: "Shop car seat covers by colour in Nigeria: pure black, black and ash/grey, cream and black, beige leather, brown, red, blue and pink. Real Naira prices.",
      path: "/seat-covers-by-colors",
      image: ogImage.url,
    }),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Seat covers by colour", path: "/seat-covers-by-colors" }])),
      jsonLd(faqLd(FAQS)),
    ],
  }),
  component: SeatColorHub,
});

function SeatColorHub() {
  const { data: entries } = useSuspenseQuery(hubQuery);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Seat covers by colour" }]} />
      <header className="max-w-3xl">
        <div className="eyebrow mb-2">Seat covers</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">Car Seat Covers by Colour in Nigeria</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-foreground/85">
          Pick the interior colour first, then compare the leather sets we actually stock. Every set below is full coverage — two front seats and the three-seat rear bench — with real prices in Naira. 7-seater SUV sets are included where available.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/assistant" search={{}}>
              <Sparkles className="size-4" /> Help me choose a colour
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/$slug" params={{ slug: "seat-covers" }}>All seat covers</Link>
          </Button>
        </div>
      </header>

      <section className="mt-10">
        <SectionHeading title="Shop by seat cover colour" description="Grouped so all the black-and-grey sets — or all the beige ones — sit on one page." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(({ meta, count, image, minPrice }) => (
            <Link
              key={meta.slug}
              to="/seat-covers-by-colors/$color"
              params={{ color: meta.slug }}
              className="surface-card surface-card-hover flex items-center gap-4 overflow-hidden p-3"
            >
              <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {image ? (
                  <img src={image} alt={`${meta.label} car seat cover`} width={160} height={160} loading="lazy" decoding="async" className="size-full object-contain p-1" />
                ) : (
                  <div className="flex size-full">
                    {meta.swatch.map((c) => (
                      <span key={c} className="flex-1" style={{ background: c }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {meta.swatch.map((c) => (
                    <span key={c} className="size-3 rounded-full border border-border" style={{ background: c }} aria-hidden="true" />
                  ))}
                </div>
                <div className="mt-1 text-sm font-bold leading-snug">{meta.label} seat covers</div>
                <div className="text-xs text-muted-foreground">{count} sets · from {formatNaira(minPrice)}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <SectionHeading title="Frequently asked questions" />
        <div className="divide-y divide-border rounded-2xl border border-border">
          {FAQS.map((f) => (
            <details key={f.q} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-bold">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
