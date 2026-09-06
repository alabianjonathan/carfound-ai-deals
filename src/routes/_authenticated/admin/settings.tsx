import { useEffect, useRef, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ImageUp, Plus, Trash2 } from "lucide-react";
import { getAdminSettings, saveSettings } from "@/lib/admin-cms.functions";
import { uploadProductImage } from "@/lib/admin.functions";
import { DEFAULT_MENU, parseMenu, type MenuItem } from "@/lib/menu";
import { Panel } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import logoLockup from "@/assets/logo-lockup.webp.asset.json";
import logoIcon from "@/assets/logo-icon.png.asset.json";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: SettingsAdmin });

const GROUPS: { title: string; description: string; keys: string[] }[] = [
  { title: "Homepage", description: "Headline and section titles shown on the front page.", keys: ["hero_title", "hero_subtitle", "essentials_title", "seat_covers_title"] },
  { title: "Announcement bar", description: "Shown at the top of every page when not empty (e.g. 'Free delivery in Lagos this week').", keys: ["announcement"] },
  { title: "Contact", description: "Used for the WhatsApp order button and footer.", keys: ["whatsapp_number", "contact_email", "footer_text"] },
];

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("Could not read file"));
    r.readAsDataURL(file);
  });
}

function LogoUploader({
  label,
  hint,
  value,
  fallback,
  onChange,
  previewClass,
}: {
  label: string;
  hint: string;
  value: string;
  fallback: string;
  onChange: (url: string) => void;
  previewClass: string;
}) {
  const uploadFn = useServerFn(uploadProductImage);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      toast.error("Use a PNG, JPG, WebP, GIF or AVIF image");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image is over 5MB");
      return;
    }
    setUploading(true);
    try {
      const base64 = await fileToBase64(f);
      const res = await uploadFn({ data: { filename: f.name, contentType: f.type as "image/png", base64 } });
      onChange(res.url);
      toast.success("Logo uploaded — remember to save settings");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
      <div>
        <Label>{label}</Label>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="rounded-lg" disabled={uploading} onClick={() => fileRef.current?.click()}>
            <ImageUp className="size-4" />
            {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" className="rounded-lg text-muted-foreground" onClick={() => onChange("")}>
              <Trash2 className="size-4" />
              Use default
            </Button>
          )}
          <input ref={fileRef} type="file" accept={ACCEPTED.join(",")} className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        {!value && <p className="mt-2 text-xs text-muted-foreground">Currently using the built-in logo.</p>}
      </div>
      <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-secondary/40 p-4">
        <img src={value || fallback} alt={`${label} preview`} className={previewClass} />
      </div>
    </div>
  );
}

function MenuEditor({ value, onChange }: { value: string; onChange: (json: string) => void }) {
  const items = parseMenu(value);
  const update = (next: MenuItem[]) => onChange(JSON.stringify(next));
  const set = (i: number, patch: Partial<MenuItem>) => update(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j]!, next[i]!];
    update(next);
  };
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted-foreground">No menu links yet. Add one below.</p>}
      {items.map((it, i) => (
        <div key={i} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <Label htmlFor={`menu-label-${i}`}>Label</Label>
            <Input id={`menu-label-${i}`} value={it.label} onChange={(e) => set(i, { label: e.target.value })} className="mt-1 rounded-lg" placeholder="Shop" />
          </div>
          <div>
            <Label htmlFor={`menu-to-${i}`}>Link (path)</Label>
            <Input id={`menu-to-${i}`} value={it.to} onChange={(e) => set(i, { to: e.target.value })} className="mt-1 rounded-lg" placeholder="/seat-covers" />
          </div>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon" className="rounded-lg" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="size-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="rounded-lg" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="size-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="rounded-lg text-destructive" aria-label="Remove" onClick={() => update(items.filter((_, idx) => idx !== i))}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="rounded-lg" onClick={() => update([...items, { label: "", to: "/" }])}>
          <Plus className="size-4" /> Add menu link
        </Button>
        <Button type="button" variant="ghost" className="rounded-lg text-muted-foreground" onClick={() => update(DEFAULT_MENU)}>
          Reset to default
        </Button>
      </div>
    </div>
  );
}

function SettingsAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const get = useServerFn(getAdminSettings);
  const save = useServerFn(saveSettings);
  const { data } = useQuery({ queryKey: ["admin-settings"], queryFn: () => get() });
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) setValues(Object.fromEntries(data.map((s) => [s.key, s.value])));
  }, [data]);
  const labels = Object.fromEntries((data ?? []).map((s) => [s.key, s.label ?? s.key]));
  const mut = useMutation({
    mutationFn: () => save({ data: { values } }),
    onSuccess: () => {
      toast.success("Settings saved");
      void qc.invalidateQueries({ queryKey: ["admin-settings"] });
      void qc.invalidateQueries({ queryKey: ["site-settings"] });
      void qc.invalidateQueries({ queryKey: ["home"] });
      void router.invalidate();
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const long = (k: string) => /subtitle|announcement|footer_text/.test(k);
  const setKey = (k: string, v: string) => setValues((prev) => ({ ...prev, [k]: v }));

  return (
    <form
      className="mx-auto max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        mut.mutate();
      }}
    >
      <Panel title="Branding" description="Logos shown in the header, footer, admin sidebar and sign-in page. Transparent PNG recommended.">
        <div className="space-y-6">
          <LogoUploader
            label="Site logo (full lockup)"
            hint="Wide logo with the wordmark. Ideal size around 1920×485px."
            value={values["logo_url"] ?? ""}
            fallback={logoLockup.url}
            onChange={(u) => setKey("logo_url", u)}
            previewClass="h-10 w-auto max-w-[260px] object-contain"
          />
          <LogoUploader
            label="Logo icon (square mark)"
            hint="Square icon used in compact spaces. Ideal size 512×512px."
            value={values["logo_icon_url"] ?? ""}
            fallback={logoIcon.url}
            onChange={(u) => setKey("logo_icon_url", u)}
            previewClass="size-14 object-contain"
          />
        </div>
      </Panel>
      <Panel title="Navigation menu" description="Links shown in the website header (desktop and mobile menu). Use paths like /seat-covers, /blog or /about.">
        <MenuEditor value={values["header_menu"] ?? ""} onChange={(json) => setKey("header_menu", json)} />
      </Panel>
      {GROUPS.map((g) => (
        <Panel key={g.title} title={g.title} description={g.description}>
          <div className="space-y-4">
            {g.keys.map((k) => (
              <div key={k}>
                <Label htmlFor={k}>{labels[k] ?? k}</Label>
                {long(k) ? (
                  <Textarea id={k} rows={2} value={values[k] ?? ""} onChange={(e) => setKey(k, e.target.value)} className="mt-1 rounded-lg" />
                ) : (
                  <Input id={k} value={values[k] ?? ""} onChange={(e) => setKey(k, e.target.value)} className="mt-1 rounded-lg" />
                )}
              </div>
            ))}
          </div>
        </Panel>
      ))}
      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" className="h-11 px-6 font-bold shadow-panel" disabled={mut.isPending || !data}>
          {mut.isPending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
