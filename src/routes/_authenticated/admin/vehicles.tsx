import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getAdminInstallations } from "@/lib/installations.functions";
import { deleteMake, deleteModel, listAdminVehicles, saveMake, saveModel, type MakeInput, type ModelInput } from "@/lib/admin-cms.functions";
import { Panel, Table, fieldCls, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/vehicles")({ component: VehiclesAdmin });

const emptyMake: MakeInput = { name: "", slug: "", sort_order: 0 };
const emptyModel = (make_id: string): ModelInput => ({ make_id, name: "", slug: "", body_type: "sedan", seats: 5, year_start: 2005, year_end: 2026, is_featured: false, sort_order: 0 });
const BODY = ["sedan", "suv", "hatchback", "minivan", "pickup", "coupe", "wagon", "bus"] as const;

function VehiclesAdmin() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminVehicles);
  const sMake = useServerFn(saveMake);
  const dMake = useServerFn(deleteMake);
  const sModel = useServerFn(saveModel);
  const dModel = useServerFn(deleteModel);
  const { data, isLoading } = useQuery({ queryKey: ["admin-vehicles"], queryFn: () => list() });
  const listInst = useServerFn(getAdminInstallations);
  const { data: inst } = useQuery({ queryKey: ["admin-installations-photos"], queryFn: () => listInst() });
  const photos = (inst?.rows ?? []).filter((r) => r.is_visible && (r.cover_image || r.cover_small) && r.cover_alt);
  const [selMake, setSelMake] = useState<string | null>(null);
  const [makeForm, setMakeForm] = useState<MakeInput | null>(null);
  const [modelForm, setModelForm] = useState<ModelInput | null>(null);

  const activeMake = selMake ?? data?.makes[0]?.id ?? null;
  const models = (data?.models ?? []).filter((m) => m.make_id === activeMake);
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-vehicles"] });
    void qc.invalidateQueries({ queryKey: ["admin-meta"] });
  };
  const onErr = (e: unknown) => toast.error((e as Error).message);
  const makeMut = useMutation({ mutationFn: (m: MakeInput) => sMake({ data: { ...m, slug: m.slug || undefined } }), onSuccess: () => { toast.success("Make saved"); setMakeForm(null); refresh(); }, onError: onErr });
  const delMakeMut = useMutation({ mutationFn: (id: string) => dMake({ data: { id } }), onSuccess: () => { toast.success("Make deleted"); setSelMake(null); refresh(); }, onError: onErr });
  const modelMut = useMutation({ mutationFn: (m: ModelInput) => sModel({ data: { ...m, slug: m.slug || undefined } }), onSuccess: () => { toast.success("Model saved"); setModelForm(null); refresh(); }, onError: onErr });
  const delModelMut = useMutation({ mutationFn: (id: string) => dModel({ data: { id } }), onSuccess: () => { toast.success("Model deleted"); refresh(); }, onError: onErr });

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <Panel
        title="Makes"
        action={
          <Button size="sm" variant="outline" onClick={() => setMakeForm(emptyMake)}><Plus className="size-4" /> Add</Button>
        }
      >
        {makeForm && (
          <form
            className="mb-3 space-y-2 rounded-lg border border-border bg-secondary/40 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              makeMut.mutate(makeForm);
            }}
          >
            <Input value={makeForm.name} onChange={(e) => setMakeForm({ ...makeForm, name: e.target.value })} placeholder="Make name (e.g. Kia)" required autoFocus />
            <Input inputMode="numeric" value={makeForm.sort_order ?? 0} onChange={(e) => setMakeForm({ ...makeForm, sort_order: Number(e.target.value) || 0 })} placeholder="Sort order" />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="font-bold" disabled={makeMut.isPending}>{makeForm.id ? "Update" : "Add make"}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setMakeForm(null)}>Cancel</Button>
            </div>
          </form>
        )}
        <ul className="space-y-0.5">
          {data?.makes.map((m) => (
            <li key={m.id} className={cn("group flex items-center rounded-lg text-sm", activeMake === m.id ? "bg-ink text-ink-foreground" : "hover:bg-secondary")}>
              <button className="flex-1 px-3 py-2 text-left font-semibold" onClick={() => setSelMake(m.id)}>
                {m.name} <span className={cn("text-xs", activeMake === m.id ? "text-white/60" : "text-muted-foreground")}>· {(data?.models ?? []).filter((x) => x.make_id === m.id).length} models</span>
              </button>
              <button className="p-1.5 opacity-0 group-hover:opacity-100" title="Edit" onClick={() => setMakeForm({ id: m.id, name: m.name, slug: m.slug, sort_order: m.sort_order })}><Pencil className="size-3.5" /></button>
              <button className="p-1.5 pr-2 opacity-0 group-hover:opacity-100" title="Delete" onClick={() => confirm(`Delete ${m.name}?`) && delMakeMut.mutate(m.id)}><Trash2 className="size-3.5" /></button>
            </li>
          ))}
          {isLoading && <li className="px-3 py-2 text-sm text-muted-foreground">Loading…</li>}
        </ul>
      </Panel>

      <div className="space-y-4">
        {modelForm && (
          <Panel title={modelForm.id ? "Edit model" : "Add model"}>
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                modelMut.mutate(modelForm);
              }}
            >
              <div>
                <Label>Make</Label>
                <select value={modelForm.make_id} onChange={(e) => setModelForm({ ...modelForm, make_id: e.target.value })} className={`${fieldCls} mt-1`}>
                  {data?.makes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <Label>Model name</Label>
                <Input value={modelForm.name} onChange={(e) => setModelForm({ ...modelForm, name: e.target.value })} className="mt-1" placeholder="e.g. Camry" required />
              </div>
              <div>
                <Label>Body type</Label>
                <select value={modelForm.body_type} onChange={(e) => setModelForm({ ...modelForm, body_type: e.target.value as ModelInput["body_type"] })} className={`${fieldCls} mt-1 capitalize`}>
                  {BODY.map((b) => <option key={b} value={b}>{b === "suv" ? "SUV" : b}</option>)}
                </select>
              </div>
              <div>
                <Label>Seats</Label>
                <Input inputMode="numeric" value={modelForm.seats} onChange={(e) => setModelForm({ ...modelForm, seats: Number(e.target.value) || 5 })} className="mt-1" />
              </div>
              <div>
                <Label>Year from</Label>
                <Input inputMode="numeric" value={modelForm.year_start} onChange={(e) => setModelForm({ ...modelForm, year_start: Number(e.target.value) || 2005 })} className="mt-1" />
              </div>
              <div>
                <Label>Year to</Label>
                <Input inputMode="numeric" value={modelForm.year_end} onChange={(e) => setModelForm({ ...modelForm, year_end: Number(e.target.value) || 2026 })} className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <Label>Model page header photo</Label>
                <p className="text-xs text-muted-foreground">Pick a clean installation photo with no text or price overlay. Leave empty to show no header photo.</p>
                <select value={modelForm.hero_installation_id ?? ""} onChange={(e) => setModelForm({ ...modelForm, hero_installation_id: e.target.value || null })} className={`${fieldCls} mt-1`} aria-label="Model page header photo">
                  <option value="">No header photo</option>
                  {photos.map((r) => <option key={r.id} value={r.id}>{r.title} — {r.vehicle_model}</option>)}
                </select>
                {(() => { const r = photos.find((x) => x.id === modelForm.hero_installation_id); const src = r?.cover_small ?? r?.cover_image; return src ? <img src={src} alt={r?.cover_alt ?? ""} className="mt-2 h-28 w-40 rounded-md object-cover" /> : null; })()}
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 sm:col-span-2">
                <div>
                  <div className="text-sm font-semibold">Featured on homepage</div>
                  <div className="text-xs text-muted-foreground">Featured models get year pages in the sitemap.</div>
                </div>
                <Switch checked={modelForm.is_featured} onCheckedChange={(v) => setModelForm({ ...modelForm, is_featured: v })} />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" className="font-bold" disabled={modelMut.isPending}>{modelForm.id ? "Update model" : "Add model"}</Button>
                <Button type="button" variant="ghost" onClick={() => setModelForm(null)}>Cancel</Button>
              </div>
            </form>
          </Panel>
        )}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold">{data?.makes.find((m) => m.id === activeMake)?.name ?? "Models"} models</h2>
          <Button size="sm" className="font-bold" disabled={!activeMake} onClick={() => activeMake && setModelForm(emptyModel(activeMake))}><Plus className="size-4" /> Add model</Button>
        </div>
        <Table head={<><th className={th}>Model</th><th className={th}>Body</th><th className={th}>Seats</th><th className={th}>Years</th><th className={th}>Fitted products</th><th className={th}></th></>}>
          {models.map((m) => (
            <tr key={m.id} className="hover:bg-secondary/40">
              <td className={td}><span className="font-semibold">{m.name}</span>{m.is_featured && <Star className="ml-1 inline size-3.5 fill-primary text-primary" />}<div className="text-xs text-muted-foreground">/{data?.makes.find((x) => x.id === m.make_id)?.slug}-{m.slug}-accessories</div></td>
              <td className={`${td} capitalize`}>{m.body_type === "suv" ? "SUV" : m.body_type}</td>
              <td className={td}>{m.seats}</td>
              <td className={td}>{m.year_start}–{m.year_end}</td>
              <td className={td}>{m.product_count}</td>
              <td className={`${td} whitespace-nowrap text-right`}>
                <Button variant="ghost" size="icon" title="Edit" onClick={() => setModelForm({ id: m.id, make_id: m.make_id, name: m.name, slug: m.slug, body_type: m.body_type, seats: m.seats, year_start: m.year_start, year_end: m.year_end, is_featured: m.is_featured, sort_order: m.sort_order, hero_installation_id: m.hero_installation_id ?? null })}><Pencil className="size-4" /></Button>
                <Button variant="ghost" size="icon" title="Delete" className="text-destructive" onClick={() => confirm(`Delete ${m.name}? Its fitment rows will be removed.`) && delModelMut.mutate(m.id)}><Trash2 className="size-4" /></Button>
              </td>
            </tr>
          ))}
          {!isLoading && !models.length && <tr><td className={`${td} py-8 text-center text-muted-foreground`} colSpan={6}>No models for this make yet.</td></tr>}
        </Table>
      </div>
    </div>
  );
}
