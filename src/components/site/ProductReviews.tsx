import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import type { ProductReview, ReviewSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { reviewSchema } from "@/lib/review-validation";
import { StoreTrust } from "./StoreTrust";

export function Stars({ value, className, size = 16 }: { value: number; className?: string; size?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? "fill-primary text-primary" : "text-muted-foreground/40"} />
      ))}
    </span>
  );
}

export function ProductReviews({ productId, productName, reviews, summary }: { productId: string; productName: string; reviews: ProductReview[]; summary: ReviewSummary }) {
  const qc = useQueryClient();
  // Reviews are sent to the store on WhatsApp; published reviews are added to the site files.
  const send = async ({ data }: { data: { rating: number; authorName: string; carModel?: string | null | undefined; title?: string | null | undefined; body: string } }) => {
    const text = `Hello CarAccessories.ng, here is my review of ${productName}:\nRating: ${data.rating}/5\nName: ${data.authorName}${data.carModel ? `\nCar: ${data.carModel}` : ""}${data.title ? `\nTitle: ${data.title}` : ""}\n${data.body}`;
    window.open(`https://wa.me/2348167386753?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [carModel, setCarModel] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const update = () => { if (window.location.hash === "#leave-review") setOpen(true); };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setState("saving");
    try {
      const values = reviewSchema.parse({ productId, authorName: name.trim(), authorEmail: email.trim(), rating, title: title.trim(), carModel, body: body.trim() });
      let photoData: string | undefined;
      if (photo) {
        if (!/^image\/(jpeg|png|webp)$/.test(photo.type) || photo.size > 5 * 1024 * 1024) throw new Error("Use a JPG, PNG or WebP photo under 5 MB.");
        const bitmap = await createImageBitmap(photo);
        const canvas = document.createElement("canvas");
        const ratio = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.round(bitmap.width * ratio); canvas.height = Math.round(bitmap.height * ratio);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Photo processing is unavailable.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
        photoData = canvas.toDataURL("image/webp", 0.78).split(",")[1];
        if (!photoData || !canvas.toDataURL("image/webp").startsWith("data:image/webp")) throw new Error("Please use another browser to upload your photo.");
      }
      await send({ data: reviewSchema.parse({ ...values, ...(photoData ? { photo: photoData } : {}) }) });
      setState("done");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["product"] });
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <section className="mt-16" id="reviews">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Customer reviews</h2>
          {summary.count > 0 ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Stars value={summary.average} />
              <span className="font-semibold text-foreground">{summary.average.toFixed(1)} out of 5</span>
              <span>· {summary.count} {summary.count === 1 ? "review" : "reviews"}</span>
            </p>
          ) : (
            <StoreTrust />
          )}
        </div>
        <Button type="button" variant={open ? "outline" : "default"} onClick={() => setOpen((v) => !v)}>
          {open ? "Cancel" : "Write a review"}
        </Button>
      </div>

      {state === "done" && (
        <p className="mt-4 rounded-xl border border-primary/30 bg-primary-soft/60 p-4 text-sm">Thank you! Send the WhatsApp message that opened, and we'll add your review once we check it.</p>
      )}

      {open && (
        <form id="leave-review" onSubmit={onSubmit} className="surface-card mt-6 grid scroll-mt-24 gap-4 p-5 sm:max-w-xl">
          <p className="text-sm font-semibold">Review {productName}</p>
          <div>
            <span className="text-sm font-semibold">Your rating</span>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Button key={i} type="button" size="icon" variant="ghost" onClick={() => setRating(i)} aria-pressed={i === rating} aria-label={`${i} star${i > 1 ? "s" : ""}`}>
                  <Star className={cn("size-7", i <= rating ? "fill-primary text-primary" : "text-muted-foreground/40")} />
                </Button>
              ))}
            </div>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold">
            Your name
            <input required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Email <span className="font-normal text-muted-foreground">(optional, never shown)</span>
            <input type="email" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Headline <span className="font-normal text-muted-foreground">(optional)</span>
            <input maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Your review
            <textarea required minLength={5} maxLength={1500} rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="rounded-xl border border-input bg-background p-3 text-sm font-normal outline-none focus:border-primary" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">Car model<input required minLength={2} maxLength={100} value={carModel} onChange={e => setCarModel(e.target.value)} className="h-11 rounded-lg border border-input bg-background px-3" /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setPhoto(e.target.files?.[0] ?? null)} className="max-w-full text-sm font-normal" /></label>
          <p className="text-xs text-muted-foreground">Your review and photo will appear only after approval. Upload only photos you own; avoid number plates and faces.</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={state === "saving"} className="justify-self-start">
            {state === "saving" ? "Sending…" : "Submit review"}
          </Button>
        </form>
      )}

      {reviews.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="surface-card p-5">
              <Stars value={r.rating} />
              <p className="sr-only">{r.rating} out of 5 stars</p>
              {r.title && <h3 className="mt-2 text-sm font-bold">{r.title}</h3>}
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{r.body}</p>
              {r.photo_url && <img src={r.photo_url} alt={`${r.author_name}'s accessory in their ${r.car_model || "car"}`} width={500} height={375} loading="lazy" className="mt-3 aspect-[4/3] w-full rounded-lg object-cover" />}
              <p className="mt-3 text-xs font-semibold text-foreground/70">
                {r.author_name}{r.car_model ? ` · ${r.car_model}` : ""} · {new Date(r.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
