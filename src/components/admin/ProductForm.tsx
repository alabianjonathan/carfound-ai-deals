import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { getAdminMeta, saveAdminProduct, uploadProductImage, type ProductInput } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const emptyProduct: ProductInput = {
  name: "",
  description: null,
  price: 0,
  sale_price: null,
  sale_ends_at: null,
  seo_short_name: null,
  image: null,
  images: [],
  category_id: null,
  brand: null,
  sku: null,
  stock_status: "in_stock",
  fitment_type: "universal",
  fitment_status: null,
  fitment_notes: null,
  installation_available: false,
  installation_price: null,
  bundle_eligible: true,
  product_priority: 0,
  pickup_today_available: false,
  features: [],
  is_active: true,
  tags: [],
  compatibility: [],
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

const field = "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm";

export function ProductForm({ initial, onSaved }: { initial: ProductInput; onSaved: (r: { id: string; slug: string }) => void }) {
  const [p, setP] = useState<ProductInput>(initial);
  const [featuresText, setFeaturesText] = useState(initial.features.join("\n"));
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const metaFn = useServerFn(getAdminMeta);
  const saveFn = useServerFn(saveAdminProduct);
  const uploadFn = useServerFn(uploadProductImage);
  const { data: meta } = useQuery({ queryKey: ["admin-meta"], queryFn: () => metaFn(), staleTime: 5 * 60_000 });

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const num = (v: string) => (v.trim() === "" ? null : Number(v.replace(/[^\d.]/g, "")));

  const save = useMutation({
    mutationFn: () =>
      saveFn({
        data: {
          ...p,
          features: featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
          image: p.image ?? p.images[0] ?? null,
          brand: p.brand?.trim() || null,
          sku: p.sku?.trim() || null,
          description: p.description?.trim() || null,
        },
      }),
    onSuccess: (r) => {
      toast.success("Product saved");
      onSaved(r);
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) {
        if (f.size > 5 * 1024 * 1024) {
          toast.error(`${f.name} is over 5MB`);
          continue;
        }
        const base64 = await fileToBase64(f);
        const res = await uploadFn({ data: { filename: f.name, contentType: f.type as "image/jpeg", base64 } });
        setP((prev) => ({ ...prev, images: [...prev.images, res.url], image: prev.image ?? res.url }));
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const modelsForMake = useMemo(() => {
    const map = new Map<string, NonNullable<typeof meta>["models"]>();
    for (const m of meta?.models ?? []) map.set(m.make_id, [...(map.get(m.make_id) ?? []), m]);
    return map;
  }, [meta]);

  return (
    <form
      className="grid gap-6 lg:grid-cols-[1fr_320px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (!p.name.trim()) {
          toast.error("Name is required");
          return;
        }
        if (!(p.price > 0)) {
          toast.error("Price must be greater than 0");
          return;
        }
        save.mutate();
      }}
    >
      <div className="space-y-6">
        {/* Basics */}
        <section className="surface-panel space-y-4 p-5">
          <h2 className="font-extrabold">Basics</h2>
          <div>
            <Label htmlFor="name">Product name</Label>
            <Input id="name" value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Hongtu 12D Full Coverage Leather Car Seat Cover - Black" className="mt-1 rounded-xl" required />
          </div>
          <div>
            <Label htmlFor="seo-short-name">Short search name (optional)</Label>
            <Input id="seo-short-name" maxLength={60} value={p.seo_short_name ?? ""} onChange={(e) => set("seo_short_name", e.target.value || null)} placeholder="e.g. Carbon Fibre Smart Key Cover (4-Button)" className="mt-1 rounded-xl" />
            <p className="mt-1 text-xs text-muted-foreground">Used in the Google title as "[short name] — ₦price". Leave empty to shorten the product name automatically.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price">Price (₦)</Label>
              <Input id="price" inputMode="numeric" value={p.price || ""} onChange={(e) => set("price", num(e.target.value) ?? 0)} className="mt-1 rounded-xl" required />
            </div>
            <div>
              <Label htmlFor="sale">Sale price (₦, optional)</Label>
              <Input id="sale" inputMode="numeric" value={p.sale_price ?? ""} onChange={(e) => set("sale_price", num(e.target.value))} className="mt-1 rounded-xl" placeholder="Leave empty for no discount" />
            </div>
            <div>
              <Label htmlFor="sale-end">Sale ends (Lagos time, optional)</Label>
              <Input id="sale-end" type="datetime-local" value={p.sale_ends_at ? new Date(Date.parse(p.sale_ends_at) + 3600000).toISOString().slice(0, 16) : ""} onChange={e => set("sale_ends_at", e.target.value ? new Date(`${e.target.value}:00+01:00`).toISOString() : null)} className="mt-1" />
              <p className="mt-1 text-xs text-muted-foreground">Only dated, active sales show a crossed-out price. The regular price resumes at the deadline.</p>
            </div>
            <div>
              <Label>Category</Label>
              <select value={p.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)} className={cn(field, "mt-1")}>
                <option value="">No category</option>
                {meta?.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Stock status</Label>
              <select value={p.stock_status} onChange={(e) => set("stock_status", e.target.value as ProductInput["stock_status"])} className={cn(field, "mt-1")}>
                <option value="in_stock">In stock</option>
                <option value="limited">Limited</option>
                <option value="preorder">Pre-order</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
            </div>
            <div>
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" value={p.brand ?? ""} onChange={(e) => set("brand", e.target.value)} className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" value={p.sku ?? ""} onChange={(e) => set("sku", e.target.value)} className="mt-1 rounded-xl" />
            </div>
          </div>
          <div>
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={5} value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} className="mt-1 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="features">Key features (one per line)</Label>
            <Textarea id="features" rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="mt-1 rounded-xl" placeholder={"Full coverage front and back\nBreathable perforated leather"} />
          </div>
          <div className="grid gap-4">
            <div>
              <Label htmlFor="slug">URL slug (optional)</Label>
              <Input id="slug" value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value)} className="mt-1 rounded-xl" placeholder="auto-generated from name" />
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="surface-panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Images</h2>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => void onFiles(e.target.files)} />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Upload
            </Button>
          </div>
          {p.images.length === 0 ? (
            <p className="text-sm text-muted-foreground">No images yet. Upload JPG/PNG/WebP up to 5MB — the first one becomes the main image.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {p.images.map((url) => (
                <div key={url} className={cn("group relative aspect-square overflow-hidden rounded-xl border bg-white", p.image === url && "ring-2 ring-primary")}>
                  <img src={url} alt="" className="size-full object-contain p-1" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-background/90 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button type="button" title="Make main image" className="rounded-md p-1 hover:bg-secondary" onClick={() => set("image", url)}>
                      <Star className={cn("size-4", p.image === url && "fill-primary text-primary")} />
                    </button>
                    <button type="button" title="Remove" className="rounded-md p-1 text-destructive hover:bg-secondary" onClick={() => setP((prev) => ({ ...prev, images: prev.images.filter((u) => u !== url), image: prev.image === url ? (prev.images.find((u) => u !== url) ?? null) : prev.image }))}>
                      <X className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div>
            <Label htmlFor="imgurl">Or paste an image URL</Label>
            <div className="mt-1 flex gap-2">
              <Input id="imgurl" placeholder="https://…" className="rounded-xl" onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                const v = (e.target as HTMLInputElement).value.trim();
                if (!/^https?:\/\//.test(v)) {
                  toast.error("Enter a full https:// URL");
                  return;
                }
                setP((prev) => ({ ...prev, images: [...prev.images, v], image: prev.image ?? v }));
                (e.target as HTMLInputElement).value = "";
              }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Press Enter to add.</p>
          </div>
        </section>

        {/* Installation & priority */}
        <section className="surface-panel space-y-4 p-5">
          <h2 className="font-extrabold">Installation & ranking</h2>
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label>Available for pickup today</Label>
              <p className="text-xs text-muted-foreground">Only turn this on when the item is physically available at the Ikeja store.</p>
            </div>
            <Switch checked={p.pickup_today_available} onCheckedChange={(v) => set("pickup_today_available", v)} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label>Professional installation available</Label>
              <p className="text-xs text-muted-foreground">Shows “Installation available in Ikeja” and lets shoppers add fitting at checkout.</p>
            </div>
            <Switch checked={p.installation_available} onCheckedChange={(v) => set("installation_available", v)} />
          </div>
          {p.installation_available && (
            <div>
              <Label htmlFor="install-price">Installation fee (₦)</Label>
              <Input id="install-price" inputMode="numeric" value={p.installation_price ?? ""} onChange={(e) => set("installation_price", num(e.target.value))} className="mt-1 rounded-xl" placeholder="5000" />
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label>Can appear in bundles</Label>
              <p className="text-xs text-muted-foreground">Allow this product inside ready-made packs.</p>
            </div>
            <Switch checked={p.bundle_eligible} onCheckedChange={(v) => set("bundle_eligible", v)} />
          </div>
          <div>
            <Label htmlFor="priority">Priority</Label>
            <p className="text-xs text-muted-foreground">Higher numbers show earlier in listings and recommendations (-100 to 100).</p>
            <Input id="priority" inputMode="numeric" value={p.product_priority} onChange={(e) => set("product_priority", Number(String(e.target.value).replace(/[^\d-]/g, "")) || 0)} className="mt-1 rounded-xl" />
          </div>
        </section>

        {/* Fitment */}
        <section className="surface-panel space-y-4 p-5">
          <h2 className="font-extrabold">Vehicle fitment</h2>
          <div>
            <Label>Fitment badge shown to shoppers</Label>
            <select
              value={p.fitment_status ?? ""}
              onChange={(e) => set("fitment_status", (e.target.value || null) as ProductInput["fitment_status"])}
              className={cn(field, "mt-1")}
            >
              <option value="">Automatic (from the fitment data below)</option>
              <option value="confirmed">Confirmed fit</option>
              <option value="universal">Universal fit</option>
              <option value="confirm_before_ordering">Confirm before ordering</option>
            </select>
          </div>
          <div>
            <Label htmlFor="fit-notes">Fitment note</Label>
            <Input id="fit-notes" value={p.fitment_notes ?? ""} onChange={(e) => set("fitment_notes", e.target.value || null)} className="mt-1 rounded-xl" placeholder="e.g. Check boot depth on facelift models" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["universal", "make_specific", "vehicle_specific"] as const).map((f) => (
              <button key={f} type="button" onClick={() => set("fitment_type", f)} className={cn("rounded-full border px-3 py-1.5 text-sm font-semibold", p.fitment_type === f ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}>
                {f === "universal" ? "Universal" : f === "make_specific" ? "Make specific" : "Vehicle specific"}
              </button>
            ))}
          </div>
          {p.fitment_type !== "universal" && (
            <div className="space-y-2">
              {p.compatibility.map((c, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-xl border p-2 sm:grid-cols-[1fr_1fr_90px_90px_auto]">
                  <select value={c.make_id} onChange={(e) => setP((prev) => ({ ...prev, compatibility: prev.compatibility.map((x, j) => (j === i ? { ...x, make_id: e.target.value, model_id: null } : x)) }))} className={field}>
                    <option value="">Make…</option>
                    {meta?.makes.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                  <select value={c.model_id ?? ""} onChange={(e) => setP((prev) => ({ ...prev, compatibility: prev.compatibility.map((x, j) => (j === i ? { ...x, model_id: e.target.value || null } : x)) }))} className={field} disabled={p.fitment_type === "make_specific"}>
                    <option value="">{p.fitment_type === "make_specific" ? "All models" : "Model…"}</option>
                    {(modelsForMake.get(c.make_id) ?? []).map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                  <Input placeholder="From year" inputMode="numeric" value={c.year_start ?? ""} onChange={(e) => setP((prev) => ({ ...prev, compatibility: prev.compatibility.map((x, j) => (j === i ? { ...x, year_start: num(e.target.value) } : x)) }))} className="rounded-xl" />
                  <Input placeholder="To year" inputMode="numeric" value={c.year_end ?? ""} onChange={(e) => setP((prev) => ({ ...prev, compatibility: prev.compatibility.map((x, j) => (j === i ? { ...x, year_end: num(e.target.value) } : x)) }))} className="rounded-xl" />
                  <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => setP((prev) => ({ ...prev, compatibility: prev.compatibility.filter((_, j) => j !== i) }))}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => setP((prev) => ({ ...prev, compatibility: [...prev.compatibility, { make_id: meta?.makes[0]?.id ?? "", model_id: null, year_start: null, year_end: null, note: null }] }))}>
                <Plus className="size-4" /> Add compatible vehicle
              </Button>
              <p className="text-xs text-muted-foreground">Fit badges and the AI only claim "fits" for vehicles listed here.</p>
            </div>
          )}
        </section>
      </div>

      {/* Side */}
      <div className="space-y-6">
        <section className="surface-panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-extrabold">Visible on site</div>
              <div className="text-xs text-muted-foreground">Hidden products are kept but not shown.</div>
            </div>
            <Switch checked={p.is_active} onCheckedChange={(v) => set("is_active", v)} />
          </div>
          <Button type="submit" className="h-11 w-full rounded-xl font-bold" disabled={save.isPending || uploading}>
            {save.isPending ? "Saving…" : initial.id ? "Save changes" : "Create product"}
          </Button>
        </section>

        <section className="surface-panel space-y-3 p-5">
          <h2 className="font-extrabold">AI recommendation tags</h2>
          <p className="text-xs text-muted-foreground">Tick the lifestyles this product suits. Lower priority number = shown earlier (1–100).</p>
          <ul className="space-y-1.5">
            {meta?.tags.map((t) => {
              const cur = p.tags.find((x) => x.tag_id === t.id);
              return (
                <li key={t.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`tag-${t.id}`}
                    checked={!!cur}
                    onChange={(e) => setP((prev) => ({ ...prev, tags: e.target.checked ? [...prev.tags, { tag_id: t.id, priority: 50 }] : prev.tags.filter((x) => x.tag_id !== t.id) }))}
                    className="size-4 accent-primary"
                  />
                  <label htmlFor={`tag-${t.id}`} className="flex-1 text-sm">{t.name}</label>
                  {cur && (
                    <Input inputMode="numeric" value={cur.priority} onChange={(e) => setP((prev) => ({ ...prev, tags: prev.tags.map((x) => (x.tag_id === t.id ? { ...x, priority: Math.min(100, Math.max(1, Number(e.target.value) || 50)) } : x)) }))} className="h-8 w-16 rounded-lg text-center" />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </form>
  );
}
