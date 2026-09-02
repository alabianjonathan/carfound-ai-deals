import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteTag, listAdminTags, saveTag, type TagInput } from "@/lib/admin-cms.functions";
import { Panel, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/tags")({ component: TagsAdmin });

const empty: TagInput = { name: "", slug: "", description: "" };

function TagsAdmin() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminTags);
  const save = useServerFn(saveTag);
  const del = useServerFn(deleteTag);
  const [form, setForm] = useState<TagInput>(empty);
  const { data, isLoading } = useQuery({ queryKey: ["admin-tags"], queryFn: () => list() });
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-tags"] });
    void qc.invalidateQueries({ queryKey: ["admin-meta"] });
  };
  const saveMut = useMutation({
    mutationFn: () => save({ data: { ...form, slug: form.slug || undefined, description: form.description || null } }),
    onSuccess: () => {
      toast.success(form.id ? "Tag updated" : "Tag added");
      setForm(empty);
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Tag deleted");
      refresh();
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Panel title={form.id ? "Edit tag" : "Add new AI tag"} description="Tags tell the AI shopper which lifestyle or goal a product suits (e.g. ride-hailing, family, must-have).">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
        >
          <div>
            <Label htmlFor="tname">Name</Label>
            <Input id="tname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" required />
          </div>
          <div>
            <Label htmlFor="tslug">Slug</Label>
            <Input id="tslug" value={form.slug ?? ""} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="mt-1" placeholder="auto from name" />
          </div>
          <div>
            <Label htmlFor="tdesc">Description (helps the AI)</Label>
            <Textarea id="tdesc" rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="font-bold" disabled={saveMut.isPending}>
              {form.id ? "Update" : <><Plus className="size-4" /> Add tag</>}
            </Button>
            {form.id && <Button type="button" variant="ghost" onClick={() => setForm(empty)}>Cancel</Button>}
          </div>
        </form>
      </Panel>
      <div>
        <Table head={<><th className={th}>Tag</th><th className={th}>Slug</th><th className={th}>Products</th><th className={th}></th></>}>
          {data?.map((t) => (
            <tr key={t.id} className="hover:bg-secondary/40">
              <td className={td}><span className="font-semibold">{t.name}</span>{t.description && <div className="line-clamp-1 text-xs text-muted-foreground">{t.description}</div>}</td>
              <td className={`${td} text-muted-foreground`}>{t.slug}</td>
              <td className={td}>{t.product_count}</td>
              <td className={`${td} text-right whitespace-nowrap`}>
                <Button variant="ghost" size="icon" title="Edit" onClick={() => setForm({ id: t.id, name: t.name, slug: t.slug, description: t.description ?? "" })}><Pencil className="size-4" /></Button>
                <Button variant="ghost" size="icon" title="Delete" className="text-destructive" onClick={() => confirm(`Delete "${t.name}"? It will be removed from ${t.product_count} product(s).`) && delMut.mutate(t.id)}><Trash2 className="size-4" /></Button>
              </td>
            </tr>
          ))}
          {isLoading && <tr><td className={`${td} text-center text-muted-foreground`} colSpan={4}>Loading…</td></tr>}
        </Table>
      </div>
    </div>
  );
}
