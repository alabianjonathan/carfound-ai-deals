import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAdminProduct, getAdminMeta, listAdminProducts, setProductActive } from "@/lib/admin.functions";
import { formatNaira } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/site/Shared";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(["all", "active", "hidden"]).optional(),
  page: z.number().int().min(1).optional(),
});

export const Route = createFileRoute("/_authenticated/admin/products/")({
  validateSearch: (s) => searchSchema.parse(s),
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const list = useServerFn(listAdminProducts);
  const meta = useServerFn(getAdminMeta);
  const toggle = useServerFn(setProductActive);
  const del = useServerFn(deleteAdminProduct);
  const [q, setQ] = useState(search.q ?? "");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const params = { q: search.q, categoryId: search.category, status: search.status ?? "all", page: search.page ?? 1 } as const;
  const { data, isLoading } = useQuery({ queryKey: ["admin-products", params], queryFn: () => list({ data: params }) });
  const { data: m } = useQuery({ queryKey: ["admin-meta"], queryFn: () => meta(), staleTime: 5 * 60_000 });

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-products"] });
    void qc.invalidateQueries({ queryKey: ["admin-overview"] });
  };
  const toggleMut = useMutation({
    mutationFn: (v: { id: string; is_active: boolean }) => toggle({ data: v }),
    onSuccess: (_, v) => {
      toast.success(v.is_active ? "Product is live" : "Product hidden");
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Product deleted");
      setPendingDelete(null);
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const setSearch = (patch: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ search: (prev) => ({ ...prev, page: undefined, ...patch }) });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <form
          className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch({ q: q.trim() || undefined });
          }}
        >
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="h-full flex-1 bg-transparent text-sm outline-none" />
        </form>
        <select value={search.category ?? ""} onChange={(e) => setSearch({ category: e.target.value || undefined })} className="h-10 rounded-xl border border-input bg-background px-3 text-sm">
          <option value="">All categories</option>
          {m?.categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={search.status ?? "all"} onChange={(e) => setSearch({ status: e.target.value as "all" | "active" | "hidden" })} className="h-10 rounded-xl border border-input bg-background px-3 text-sm">
          <option value="all">All</option>
          <option value="active">Live</option>
          <option value="hidden">Hidden</option>
        </select>
        <Button asChild className="h-10 rounded-xl font-bold">
          <Link to="/admin/products/new"><Plus className="size-4" /> Add product</Link>
        </Button>
      </div>

      <div className="surface-panel overflow-hidden">
        <div className="border-b px-4 py-2 text-xs text-muted-foreground">{isLoading ? "Loading…" : `${data?.total ?? 0} products`}</div>
        <ul className="divide-y">
          {data?.items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
              <div className="size-12 shrink-0 overflow-hidden rounded-lg border bg-white">
                {p.image ? <img src={p.image} alt="" className="size-full object-contain p-1" loading="lazy" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to="/admin/products/$id" params={{ id: p.id }} className="truncate text-sm font-semibold hover:text-primary">{p.name}</Link>
                  {!p.is_active && <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase text-muted-foreground">Hidden</span>}
                  {p.pickup_today_available && <span className="rounded-md bg-success-soft px-1.5 py-0.5 text-[10px] font-bold uppercase text-success">Ikeja today</span>}
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                  <span>{p.category_name ?? "No category"}</span>
                  <span className="font-semibold text-foreground">
                    {p.sale_price != null ? (
                      <>
                        {formatNaira(p.sale_price)} <s className="font-normal text-muted-foreground">{formatNaira(p.price)}</s>
                      </>
                    ) : (
                      formatNaira(p.price)
                    )}
                  </span>
                  <span className="capitalize">{p.stock_status.replace(/_/g, " ")}</span>
                  <span className="capitalize">{p.fitment_type.replace(/_/g, " ")}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="ghost" size="icon" title={p.is_active ? "Hide from site" : "Show on site"} onClick={() => toggleMut.mutate({ id: p.id, is_active: !p.is_active })}>
                  {p.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </Button>
                <Button asChild variant="ghost" size="icon" title="Edit">
                  <Link to="/admin/products/$id" params={{ id: p.id }}><Pencil className="size-4" /></Link>
                </Button>
                <Button variant="ghost" size="icon" title="Delete" className="text-destructive hover:text-destructive" onClick={() => setPendingDelete({ id: p.id, name: p.name })}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
          {!isLoading && data?.items.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted-foreground">No products match.</li>}
        </ul>
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onPage={(p) => void navigate({ search: (prev) => ({ ...prev, page: p }) })} />}

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{pendingDelete?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the product, its AI tags and vehicle compatibility. Prefer "Hide" if you might bring it back.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => pendingDelete && delMut.mutate(pendingDelete.id)} disabled={delMut.isPending}>
              {delMut.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
