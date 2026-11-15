import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { installationsQuery } from "@/lib/installations-query";
import { InstallationGallery } from "@/components/site/InstallationGallery";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/installations")({
  loader: ({ context }) => context.queryClient.ensureQueryData(installationsQuery),
  head: () => ({ meta: [
    { title: "Car Accessory Installations in Lagos | Carfanzy — CarAccessories.ng" },
    { name: "description", content: "See real Carfanzy seat-cover and interior installations in Lagos. Watch our videos and enquire about suitable upgrades for your car at our Ikeja store." },
    { property: "og:title", content: "Real Carfanzy Installations in Lagos" },
    { property: "og:description", content: "Real cars, real upgrades. Explore Carfanzy installation videos and ask about products and fitting for your vehicle." },
    { property: "og:type", content: "website" }, { property: "og:url", content: "https://caraccessories.ng/installations" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://caraccessories.ng/installations" }] }),
  component: InstallationsPage,
});
function InstallationsPage() {
  const { data } = useSuspenseQuery(installationsQuery);
  const [category, setCategory] = useState<string | null>(null);
  const categories = [...new Set(data.map(r => r.category).filter((value): value is string => !!value))];
  return <main className="container-page py-10 sm:py-14"><div className="mb-8 max-w-2xl"><p className="eyebrow mb-3">Real Carfanzy installations</p><h1 className="text-3xl font-extrabold sm:text-4xl">Car Accessory Installations in Lagos</h1><p className="mt-4 text-muted-foreground">Real cars. Real upgrades. These videos show Carfanzy’s installation work in Lagos. Find inspiration, then ask our Ikeja team to confirm the right products and fitting options for your car.</p><nav aria-label="Installation services" className="mt-5 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/seat-cover-installation">Seat cover installation</Link></Button><Button asChild variant="outline"><Link to="/floor-mat-installation">Floor mat fitting</Link></Button></nav></div>{categories.length > 1 && <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Installation category"><Button variant={category === null ? "default" : "outline"} aria-pressed={category === null} onClick={() => setCategory(null)}>All installations</Button>{categories.map(c => <Button key={c} variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</Button>)}</div>}{data.length ? <InstallationGallery rows={category ? data.filter(r => r.category === category) : data} /> : <p className="text-muted-foreground">New installation videos are coming soon.</p>}</main>;
}