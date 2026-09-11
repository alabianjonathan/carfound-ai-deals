import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { savePost, slugify, type PostInput } from "@/lib/admin-cms.functions";
import { uploadProductImage } from "@/lib/admin.functions";
import { Panel, fieldCls } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/site/Markdown";

export const emptyPost: PostInput = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image: null,
  seo_title: "",
  seo_description: "",
  tags: [],
  status: "draft",
  author_name: "CarAccessories.ng",
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export function PostForm({ initial, onSaved }: { initial: PostInput; onSaved: (r: { id: string; slug: string }) => void }) {
  const [p, setP] = useState<PostInput>(initial);
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [inlineUploading, setInlineUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inlineRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const saveFn = useServerFn(savePost);
  const uploadFn = useServerFn(uploadProductImage);
  const set = <K extends keyof PostInput>(k: K, v: PostInput[K]) => setP((prev) => ({ ...prev, [k]: v }));

  const save = useMutation({
    mutationFn: (status: PostInput["status"]) =>
      saveFn({
        data: {
          ...p,
          status,
          slug: p.slug?.trim() || undefined,
          excerpt: p.excerpt?.trim() || null,
          seo_title: p.seo_title?.trim() || null,
          seo_description: p.seo_description?.trim() || null,
          author_name: p.author_name?.trim() || null,
          tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean),
        },
      }),
    onSuccess: (r, status) => {
      toast.success(status === "published" ? "Post published" : "Draft saved");
      setP((prev) => ({ ...prev, status }));
      onSaved(r);
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image is over 5MB");
      return;
    }
    setUploading(true);
    try {
      const base64 = await fileToBase64(f);
      const res = await uploadFn({ data: { filename: f.name, contentType: f.type as "image/jpeg", base64 } });
      set("cover_image", res.url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  /** Insert text at the cursor position inside the content textarea. */
  const insertAtCursor = (snippet: string) => {
    const el = textRef.current;
    const current = p.content ?? "";
    if (!el) {
      set("content", `${current}${current.endsWith("\n") || !current ? "" : "\n\n"}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? start;
    const next = `${current.slice(0, start)}${snippet}${current.slice(end)}`;
    set("content", next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const onInlineImage = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image is over 5MB");
      return;
    }
    setInlineUploading(true);
    try {
      const base64 = await fileToBase64(f);
      const res = await uploadFn({ data: { filename: f.name, contentType: f.type as "image/jpeg", base64 } });
      const alt = f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "Image";
      setPreview(false);
      insertAtCursor(`\n\n![${alt}](${res.url})\n*Caption — describe the photo*\n\n`);
      toast.success("Image added to the post");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setInlineUploading(false);
      if (inlineRef.current) inlineRef.current.value = "";
    }
  };

  const slugPreview = p.slug?.trim() ? slugify(p.slug) : slugify(p.title);

  return (
    <form className="grid gap-6 lg:grid-cols-[1fr_300px]" onSubmit={(e) => e.preventDefault()}>
      <div className="space-y-4">
        <Input value={p.title} onChange={(e) => set("title", e.target.value)} placeholder="Add title" className="h-12 rounded-lg text-lg font-bold" />
        <p className="-mt-2 text-xs text-muted-foreground">Permalink: /blog/{slugPreview || "…"}</p>
        <Panel
          title="Content"
          description="Markdown supported: # headings, **bold**, - lists, [links](https://…). Use Add image to drop a photo anywhere in the post."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inlineRef.current?.click()}
                disabled={inlineUploading}
                className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:border-primary hover:text-primary disabled:opacity-60"
              >
                {inlineUploading ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />} Add image
              </button>
              <div className="flex rounded-lg border border-border p-0.5 text-xs font-semibold">
                <button type="button" onClick={() => setPreview(false)} className={`rounded-md px-2.5 py-1 ${!preview ? "bg-ink text-ink-foreground" : ""}`}>Write</button>
                <button type="button" onClick={() => setPreview(true)} className={`rounded-md px-2.5 py-1 ${preview ? "bg-ink text-ink-foreground" : ""}`}>Preview</button>
              </div>
            </div>
          }
        >
          <input ref={inlineRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => void onInlineImage(e.target.files?.[0])} />
          {preview ? (
            <div className="prose-blog min-h-[320px]">{p.content ? <Markdown>{p.content}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}</div>
          ) : (
            <Textarea ref={textRef} rows={18} value={p.content} onChange={(e) => set("content", e.target.value)} className="min-h-[320px] rounded-lg font-mono text-[13px] leading-relaxed" placeholder={"## Why every Nigerian driver needs a fire extinguisher\n\nThe FRSC requires…"} />
          )}
        </Panel>
        <Panel title="Excerpt" description="Short summary shown on the blog list and in search results.">
          <Textarea rows={3} value={p.excerpt ?? ""} onChange={(e) => set("excerpt", e.target.value)} className="rounded-lg" maxLength={400} />
        </Panel>
        <Panel title="SEO">
          <div className="space-y-3">
            <div>
              <Label htmlFor="seot">SEO title <span className="text-muted-foreground">({(p.seo_title ?? "").length}/60)</span></Label>
              <Input id="seot" value={p.seo_title ?? ""} onChange={(e) => set("seo_title", e.target.value)} className="mt-1 rounded-lg" maxLength={70} placeholder={p.title || "Defaults to the post title"} />
            </div>
            <div>
              <Label htmlFor="seod">Meta description <span className="text-muted-foreground">({(p.seo_description ?? "").length}/160)</span></Label>
              <Textarea id="seod" rows={2} value={p.seo_description ?? ""} onChange={(e) => set("seo_description", e.target.value)} className="mt-1 rounded-lg" maxLength={170} placeholder="Defaults to the excerpt" />
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3">
              <div className="truncate text-[13px] text-success">caraccessories.ng › blog › {slugPreview}</div>
              <div className="truncate text-base font-semibold text-primary">{p.seo_title || p.title || "Post title"}</div>
              <div className="line-clamp-2 text-xs text-muted-foreground">{p.seo_description || p.excerpt || "Meta description preview…"}</div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="space-y-4">
        <Panel title="Publish">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="font-semibold capitalize">{p.status}</span></div>
            <div className="flex flex-col gap-2">
              <Button type="button" className="h-10 font-bold" disabled={save.isPending || uploading || !p.title.trim()} onClick={() => save.mutate("published")}>
                {p.status === "published" ? "Update" : "Publish"}
              </Button>
              <Button type="button" variant="outline" className="h-10" disabled={save.isPending || uploading || !p.title.trim()} onClick={() => save.mutate("draft")}>
                {p.status === "published" ? "Switch to draft" : "Save draft"}
              </Button>
            </div>
          </div>
        </Panel>
        <Panel title="Featured image">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
          {p.cover_image ? (
            <div className="relative overflow-hidden rounded-lg border">
              <img src={p.cover_image} alt="" className="aspect-[16/10] w-full object-cover" />
              <button type="button" className="absolute right-2 top-2 rounded-md bg-background/90 p-1" onClick={() => set("cover_image", null)} aria-label="Remove image"><X className="size-4" /></button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:border-primary hover:text-primary">
              {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />} Upload image
            </button>
          )}
        </Panel>
        <Panel title="Details">
          <div className="space-y-3">
            <div>
              <Label htmlFor="pslug">Slug</Label>
              <Input id="pslug" value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value)} className="mt-1 rounded-lg" placeholder="auto from title" />
            </div>
            <div>
              <Label htmlFor="ptags">Tags (comma separated)</Label>
              <Input id="ptags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="mt-1 rounded-lg" placeholder="FRSC, safety, seat covers" />
            </div>
            <div>
              <Label htmlFor="pauthor">Author</Label>
              <input id="pauthor" value={p.author_name ?? ""} onChange={(e) => set("author_name", e.target.value)} className={`${fieldCls} mt-1`} />
            </div>
          </div>
        </Panel>
      </div>
    </form>
  );
}
