import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { saveInstallation } from "@/lib/installations.functions";
import { uploadProductImage } from "@/lib/admin.functions";
import { optimiseInstallationCover } from "@/lib/installation-covers";
import { type Installation, type InstallationProduct } from "@/lib/installations";

export function InstallationEditor({ initial, products, onClose }: { initial: Installation; products: InstallationProduct[]; onClose: () => void }) {
  const [row, setRow] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const qc = useQueryClient();
  const saveFn = useServerFn(saveInstallation);
  const uploadFn = useServerFn(uploadProductImage);
  const update = <K extends keyof Installation>(key: K, value: Installation[K]) => setRow(r => ({ ...r, [key]: value }));
  const save = useMutation({ mutationFn: () => saveFn({ data: row }), onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ["admin-installations"] }), qc.invalidateQueries({ queryKey: ["installations"] })]); toast.success("Installation saved"); onClose(); }, onError: e => toast.error(e.message) });
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const [large, small] = await Promise.all([optimiseInstallationCover(file, 720), optimiseInstallationCover(file, 360)]);
      const [a,b] = await Promise.all([uploadFn({ data: large }), uploadFn({ data: small })]);
      setRow(r => ({ ...r, cover_image: a.url, cover_small: b.url }));
      toast.success("Genuine cover uploaded");
    } catch(e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  }
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    <p className="text-sm text-muted-foreground">Only enter details verified from this installation. Blank fields remain unconfirmed.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {([['title','Verified title'],['vehicle_model','Verified vehicle model'],['category','Verified category'],['source_url','Original social/video URL'],['youtube_url','Optional YouTube version'],['cover_alt','Genuine cover description']] as const).map(([key,label]) => <div key={key}><Label htmlFor={key}>{label}</Label><Input id={key} value={row[key] ?? ""} onChange={e => { if (key === "source_url") update(key, e.target.value); else update(key, e.target.value || null); }} required={key === "source_url"} /></div>)}
      <div><Label htmlFor="vehicle_year">Verified year</Label><Input id="vehicle_year" type="number" min={1900} max={2100} value={row.vehicle_year ?? ""} onChange={e => update("vehicle_year", e.target.value ? Number(e.target.value) : null)} /></div>
      <div><Label htmlFor="display_order">Display order</Label><Input id="display_order" type="number" min={0} max={9999} value={row.display_order} onChange={e => update("display_order", Number(e.target.value))} /></div>
    </div>
    <div><Label htmlFor="description">Factual description</Label><Textarea id="description" value={row.description ?? ""} onChange={e => update("description", e.target.value || null)} /></div>
    <div className="flex flex-wrap items-center gap-5">{([['featured','Homepage feature (first three by order)'],['is_visible','Visible']] as const).map(([key,label]) => <Label key={key} className="flex items-center gap-2"><Checkbox checked={row[key]} onCheckedChange={value => update(key, value === true)} />{label}</Label>)}</div>
    <div><Label htmlFor="installation-cover">Upload an actual video frame</Label><Input id="installation-cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={e => void upload(e.target.files?.[0])} />{row.cover_image && <div className="mt-2 flex items-start gap-2"><img src={row.cover_image} alt={row.cover_alt ?? "Uploaded frame"} width={90} height={160} className="h-40 w-[90px] rounded object-contain" /><Button type="button" variant="outline" onClick={() => setRow(r => ({...r, cover_image: null, cover_small: null}))}>Remove cover</Button></div>}</div>
    <fieldset><legend className="mb-2 text-sm font-bold">Verified related products</legend><Input aria-label="Search related products" placeholder="Search catalogue" value={search} onChange={e => setSearch(e.target.value)} /><div className="mt-2 max-h-52 space-y-2 overflow-y-auto">{products.filter(p => row.product_ids.includes(p.id) || p.name.toLowerCase().includes(search.toLowerCase())).map(p => <Label key={p.id} className="flex items-start gap-2 text-sm"><Checkbox checked={row.product_ids.includes(p.id)} onCheckedChange={v => update("product_ids", v === true ? [...row.product_ids,p.id] : row.product_ids.filter(id => id !== p.id))} />{p.name}</Label>)}</div></fieldset>
    <div className="flex gap-2"><Button type="submit" disabled={save.isPending || uploading}>{uploading ? "Uploading…" : "Save installation"}</Button><Button type="button" variant="outline" onClick={onClose}>Cancel</Button></div>
  </form>;
}