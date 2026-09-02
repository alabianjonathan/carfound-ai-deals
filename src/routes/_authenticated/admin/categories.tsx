import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCategory, listAdminCategories, saveCategory, type CategoryInput } from "@/lib/admin-cms.functions";
import { Panel, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/categories")({ component: Categories });

const empty: CategoryInput = { name: "", slug: "", description: "", sort_order: 0 };

function Categories() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminCategories);
  const save = useServerFn(saveCategory);
  const del = useServerFn(deleteCategory);
  const [form, setForm] = useState<CategoryInput>(empty);
  const { data, isLoading } = useQuery({ queryKey: ["admin-categories"], queryFn: () => list() });
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-categories"] });
    void qc.invalidateQueries({ queryKey: ["admin-meta"] });
  };
  const saveMut = useMutation({
    mutationFn: () => save({ data: { ...form, slug: form.slug || undefined, description: form.description || null } }),
    onSuccess: () => {
      toast.success(form.id ? "Category updated" : "Category added");
      setForm(empty);
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Category deleted");
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Panel title={form.id ? "Edit category" : "Add new category"}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
        >
          <div>
            <Label htmlFor="cname">Name</Label>
            <Input id="cname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" required />
          </div>
          <div>
            <Label htmlFor="cslug">Slug</Label>
            <Input id="cslug" value={form.slug ?? ""} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="mt-1" placeholder="auto from name" />
            <p className="mt-1 text-xs text-muted-foreground">URL: /category/{form.slug || "…"}</p>
          </div>
          <div>
            <Label htmlFor="cdesc">Description</Label>
            <Textarea id="cdesc" rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="csort">Sort order</Label>
            <Input id="csort" inputMode="numeric" value={form.sort_order ?? 0} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) || 0 })} className="mt-1" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="font-bold" disabled={saveMut.isPending}>
              {form.id ? "Update" : <><Plus className="size-4" /> Add category</>}
            </Button>
            {form.id && <Button type="button" variant="ghost" onClick={() => setForm(empty)}>Cancel</Button>}
          </div>
        </form>
      </Panel>

      <div>
        <Table head={<><th className={th}>Name</th><th className={th}>Slug</th><th className={th}>Products</th><th className={th}>Order</th><th className={th}></th></>}>
          {data?.map((c) => (
            <tr key={c.id} className="hover:bg-secondary/40">
              <td className={td}><span className="font-semibold">{c.name}</span>{c.description && <div className="line-clamp-1 text-xs text-muted-foreground">{c.description}</div>}</td>
              <td className={`${td} text-muted-foreground`}>{c.slug}</td>
              <td className={td}>{c.product_count}</td>
              <td className={td}>{c.sort_order}</td>
              <td className={`${td} text-right whitespace-nowrap`}>
                <Button variant="ghost" size="icon" title="Edit" onClick={() => setForm({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", sort_order: c.sort_order })}><Pencil className="size-4" /></Button>
                <Button variant="ghost" size="icon" title="Delete" className="text-destructive" disabled={c.product_count > 0} onClick={() => confirm(`Delete "${c.name}"?`) && delMut.mutate(c.id)}><Trash2 className="size-4" /></Button>
              </td>
            </tr>
          ))}
          {isLoading && <tr><td className={`${td} text-center text-muted-foreground`} colSpan={5}>Loading…</td></tr>}
        </Table>
        <p className="mt-2 text-xs text-muted-foreground">Categories with products can't be deleted — move the products first.</p>
      </div>
    </div>
  );
}
