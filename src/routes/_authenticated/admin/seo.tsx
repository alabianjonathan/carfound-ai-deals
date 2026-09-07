import { useEffect, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getAdminSettings, saveSettings } from "@/lib/admin-cms.functions";
import { SEO_IMAGE_KEY, SEO_PAGES, seoPage } from "@/lib/seo-pages";
import { Panel } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/seo")({ component: SeoAdmin });

function Counter({ value, max }: { value: string; max: number }) {
  const n = value.trim().length;
  return <span className={n > max ? "text-destructive" : "text-muted-foreground"}>{n}/{max}</span>;
}

function SeoAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const get = useServerFn(getAdminSettings);
  const save = useServerFn(saveSettings);
  const { data } = useQuery({ queryKey: ["admin-settings"], queryFn: () => get() });
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) setValues(Object.fromEntries(data.map((s) => [s.key, s.value])));
  }, [data]);

  const setKey = (k: string, v: string) => setValues((prev) => ({ ...prev, [k]: v }));

  const mut = useMutation({
    mutationFn: () => {
      const keys = [...SEO_PAGES.flatMap((p) => [`seo_${p.key}_title`, `seo_${p.key}_description`]), SEO_IMAGE_KEY];
      const payload = Object.fromEntries(keys.map((k) => [k, values[k] ?? ""]));
      return save({ data: { values: payload } });
    },
    onSuccess: () => {
      toast.success("SEO settings saved");
      void qc.invalidateQueries({ queryKey: ["admin-settings"] });
      void qc.invalidateQueries({ queryKey: ["site-settings"] });
      void router.invalidate();
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <form
      className="mx-auto max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        mut.mutate();
      }}
    >
      <Panel title="Search & social preview" description="This is the wording Google, ChatGPT and social apps show for each page. Leave a field empty to use the built-in wording.">
        <div>
          <Label htmlFor={SEO_IMAGE_KEY}>Default share image link</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">Full web address of a 1200×630 image used when a page has no picture of its own.</p>
          <Input id={SEO_IMAGE_KEY} value={values[SEO_IMAGE_KEY] ?? ""} onChange={(e) => setKey(SEO_IMAGE_KEY, e.target.value)} className="mt-2 rounded-lg" placeholder="https://caraccessories.ng/og-image.jpg" />
        </div>
      </Panel>

      {SEO_PAGES.map((p) => {
        const tKey = `seo_${p.key}_title`;
        const dKey = `seo_${p.key}_description`;
        const title = values[tKey] ?? "";
        const desc = values[dKey] ?? "";
        const def = seoPage(p.key);
        return (
          <Panel key={p.key} title={p.label} description={p.path}>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={tKey}>Page title</Label>
                  <span className="text-xs">
                    <Counter value={title} max={60} />
                  </span>
                </div>
                <Input id={tKey} value={title} onChange={(e) => setKey(tKey, e.target.value)} className="mt-1 rounded-lg" placeholder={def.title} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={dKey}>Description</Label>
                  <span className="text-xs">
                    <Counter value={desc} max={160} />
                  </span>
                </div>
                <Textarea id={dKey} rows={3} value={desc} onChange={(e) => setKey(dKey, e.target.value)} className="mt-1 rounded-lg" placeholder={def.description} />
              </div>
              <div className="rounded-xl border border-border bg-secondary/40 p-3">
                <p className="text-xs text-muted-foreground">Google preview</p>
                <p className="mt-1 truncate text-[15px] font-semibold text-primary">{title.trim() || def.title}</p>
                <p className="text-xs text-muted-foreground">caraccessories.ng{p.path === "/" ? "" : p.path}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{desc.trim() || def.description}</p>
              </div>
            </div>
          </Panel>
        );
      })}

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" className="h-11 px-6 font-bold shadow-panel" disabled={mut.isPending || !data}>
          {mut.isPending ? "Saving…" : "Save SEO settings"}
        </Button>
      </div>
    </form>
  );
}
