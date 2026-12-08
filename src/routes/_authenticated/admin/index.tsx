import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Car, FileText, Package, Plus, Search, Settings, Sparkles, Tags } from "lucide-react";
import { getDashboard } from "@/lib/admin-cms.functions";
import { formatNaira } from "@/lib/format";
import { Panel, StatCard, StatusPill } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const fn = useServerFn(getDashboard);
  const { data: d, isLoading } = useQuery({ queryKey: ["admin-dashboard"], queryFn: () => fn() });
  const v = (n?: number) => (isLoading ? "…" : (n ?? 0).toLocaleString());

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Products" value={v(d?.products)} hint={`${v(d?.active)} live · ${v(d?.hidden)} hidden`} />
        <StatCard label="On sale" value={v(d?.onSale)} hint="with a discount price" tone="primary" />
        <StatCard label="Blog posts" value={v(d?.posts)} hint={`${v(d?.published)} published · ${v(d?.drafts)} drafts`} />
        {d && d.noPrice > 0 ? (
          <StatCard label="Needs a price" value={v(d.noPrice)} hint="hidden until priced" tone="warning" />
        ) : (
          <StatCard label="Vehicles" value={v(d?.models)} hint={`${v(d?.makes)} makes`} />
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {[
          { to: "/admin/products/new", icon: Plus, label: "Add product" },
          { to: "/admin/posts/new", icon: FileText, label: "Write post" },
          { to: "/admin/categories", icon: Tags, label: "Categories" },
          { to: "/admin/tags", icon: Sparkles, label: "AI tags" },
          { to: "/admin/vehicles", icon: Car, label: "Vehicles" },
          { to: "/admin/searches", icon: Search, label: "Searches" },
          { to: "/admin/settings", icon: Settings, label: "Settings" },
        ].map((a) => (
          <Link key={a.to} to={a.to} search={{}} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-semibold shadow-card transition-colors hover:border-primary hover:text-primary">
            <a.icon className="size-4" /> {a.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Recently updated products"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link to="/admin/products" search={{}}>View all</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {d?.recentProducts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <div className="size-10 shrink-0 overflow-hidden rounded-lg border bg-white">{p.image && <img src={p.image} alt="" className="size-full object-contain p-0.5" />}</div>
                <Link to="/admin/products/$id" params={{ id: p.id }} className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-primary">{p.name}</Link>
                <span className="text-xs font-semibold">{p.price > 0 ? formatNaira(p.price) : "No price"}</span>
                <StatusPill status={p.is_active ? "active" : "hidden"} />
              </li>
            ))}
            {!isLoading && !d?.recentProducts.length && <li className="py-6 text-center text-sm text-muted-foreground">No products yet.</li>}
          </ul>
        </Panel>
        <Panel
          title="Recent blog posts"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link to="/admin/posts" search={{}}>View all</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {d?.recentPosts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <Link to="/admin/posts/$id" params={{ id: p.id }} className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-primary">{p.title}</Link>
                <span className="text-xs text-muted-foreground">{new Date(p.updated_at).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</span>
                <StatusPill status={p.status} />
              </li>
            ))}
            {!isLoading && !d?.recentPosts.length && (
              <li className="py-6 text-center text-sm text-muted-foreground">
                No posts yet.{" "}
                <Link to="/admin/posts/new" className="font-semibold text-primary">Write your first post</Link> — articles like "FRSC must-have accessories" help the site rank on Google.
              </li>
            )}
          </ul>
        </Panel>
      </div>

      <Panel title="How the site works">
        <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <li className="flex gap-2"><Package className="mt-0.5 size-4 shrink-0 text-primary" /> Hidden products stay in the database but disappear from the shop, AI recommendations and sitemap.</li>
          <li className="flex gap-2"><Sparkles className="mt-0.5 size-4 shrink-0 text-primary" /> AI tags with a lower priority number rank higher in the assistant and homepage.</li>
          <li className="flex gap-2"><Car className="mt-0.5 size-4 shrink-0 text-primary" /> Fit badges only say "fits" for vehicles listed in a product's compatibility rows.</li>
          <li className="flex gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-primary" /> Published posts appear at /blog and in the sitemap automatically.</li>
        </ul>
      </Panel>
    </div>
  );
}
