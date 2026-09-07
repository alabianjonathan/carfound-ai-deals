import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { submitReview } from "@/lib/reviews.functions";
import type { ProductReview, ReviewSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
  const send = useServerFn(submitReview);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setState("saving");
    try {
      await send({ data: { productId, authorName: name.trim(), authorEmail: email.trim(), rating, title: title.trim(), body: body.trim() } });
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
            <p className="mt-2 text-sm text-muted-foreground">No reviews yet — be the first to review the {productName}.</p>
          )}
        </div>
        <Button type="button" variant={open ? "outline" : "default"} onClick={() => setOpen((v) => !v)}>
          {open ? "Cancel" : "Write a review"}
        </Button>
      </div>

      {state === "done" && (
        <p className="mt-4 rounded-xl border border-primary/30 bg-primary-soft/60 p-4 text-sm">Thank you! Your review has been sent and will appear once we check it.</p>
      )}

      {open && (
        <form onSubmit={onSubmit} className="surface-card mt-6 grid gap-4 p-5 sm:max-w-xl">
          <div>
            <span className="text-sm font-semibold">Your rating</span>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} star${i > 1 ? "s" : ""}`} className="p-1">
                  <Star className={cn("size-7", i <= rating ? "fill-primary text-primary" : "text-muted-foreground/40")} />
                </button>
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
          {error && <p className="text-sm text-destructive">{error}</p>}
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
              <p className="mt-3 text-xs font-semibold text-foreground/70">
                {r.author_name} · {new Date(r.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
