import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { getAdminInstallations } from "@/lib/installations.functions";
import type { Installation } from "@/lib/installations";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InstallationEditor } from "@/components/admin/InstallationEditor";

const query = queryOptions({ queryKey: ["admin-installations"], queryFn: () => getAdminInstallations() });
export const Route = createFileRoute("/_authenticated/admin/installations")({
  loader: ({ context }) => context.queryClient.ensureQueryData(query),
  head: () => ({ meta: [{ title: "Edit Installation Gallery — CarAccessories.ng" }, { name: "description", content: "Manage genuine Carfanzy installation videos, covers and verified product links." }, { property: "og:title", content: "Installation Gallery Admin — CarAccessories.ng" }, { property: "og:description", content: "Manage Carfanzy installation records." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: AdminInstallations,
});
function AdminInstallations() {
  const { data } = useSuspenseQuery(query);
  const [editing, setEditing] = useState<Installation | null>(null);
  return <><p className="mb-5 text-sm text-muted-foreground">Choose up to three homepage features by display order. Only link catalogue products you can verify from the video.</p><div className="space-y-3">{data.rows.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"><div className="min-w-0"><h2 className="font-bold">{row.title || "Unconfirmed installation"}</h2><p className="text-xs text-muted-foreground">Order {row.display_order} · {row.is_visible ? "Visible" : "Hidden"}{row.featured ? " · Homepage feature" : ""} · {row.cover_image ? "Genuine cover" : "Cover needed"}</p></div><Button variant="outline" aria-label={`Edit ${row.title || row.display_order}`} onClick={() => setEditing(row)}><Pencil className="size-4" /> Edit</Button></div>)}</div><Dialog open={!!editing} onOpenChange={v => { if (!v) setEditing(null); }}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto"><DialogTitle>Edit installation</DialogTitle><DialogDescription>Verified details and genuine video covers</DialogDescription>{editing && <InstallationEditor key={editing.id} initial={editing} products={data.products} onClose={() => setEditing(null)} />}</DialogContent></Dialog></>;
}