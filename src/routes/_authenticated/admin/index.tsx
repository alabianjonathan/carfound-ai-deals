import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminOverview } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

function Overview() {
  const fn = useServerFn(getAdminOverview);
  const { data, isLoading } = useQuery({ queryKey: ["admin-overview"], queryFn: () => fn() });
  const cards = [
    { label: "Products", value: data?.products, to: "/admin/products", search: {} },
    { label: "Live on site", value: data?.active, to: "/admin/products", search: { status: "active" } },
    { label: "Hidden", value: data?.hidden, to: "/admin/products", search: { status: "hidden" } },
    { label: "On sale", value: data?.onSale, to: "/admin/products", search: {} },
    { label: "Categories", value: data?.categories, to: "/admin/products", search: {} },
    { label: "Vehicle models", value: data?.models, to: "/admin/products", search: {} },
  ] as const;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} search={c.search} className="surface-panel p-4 transition-colors hover:border-primary/50">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.label}</div>
            <div className="mt-1 text-3xl font-extrabold tracking-tight">{isLoading ? "…" : (c.value ?? 0).toLocaleString()}</div>
          </Link>
        ))}
      </div>
      <div className="surface-panel mt-6 p-5 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">Quick tips</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Hidden products stay in the database but disappear from the shop, AI recommendations and sitemap.</li>
          <li>AI tags (e.g. <em>must-have</em>, <em>ride-hailing</em>) with a lower priority number rank higher in recommendations.</li>
          <li>Set fitment to "make" or "vehicle specific" and add compatibility rows so fit badges stay honest.</li>
        </ul>
      </div>
    </div>
  );
}
