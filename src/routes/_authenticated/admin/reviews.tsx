import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteReview, listReviews, setReviewStatus } from "@/lib/reviews.functions";
import { Panel } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Status = "pending" | "approved" | "rejected" | "all";
const TABS: { key: Status; label: string }[] = [
  { key: "pending", label: "Awaiting review" },
  { key: "approved", label: "Published" },
  { key: "rejected", label: "Hidden" },
  { key: "all", label: "All" },
];

export const Route = createFileRoute("/_authenticated/admin/reviews")({ component: ReviewsPage, head: () => ({ meta: [{ title: "Customer Review Approval | CarAccessories.ng" }, { name: "description", content: "Approve customer product reviews and photos." }, { property: "og:title", content: "Customer Review Approval | CarAccessories.ng" }, { property: "og:description", content: "Manage customer reviews and photos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }) });

function ReviewsPage() {
  const qc = useQueryClient();
  const fetchReviews = useServerFn(listReviews);
  const changeStatus = useServerFn(setReviewStatus);
  const removeReview = useServerFn(deleteReview);
  const [status, setStatus] = useState<Status>("pending");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-reviews", status],
    queryFn: () => fetchReviews({ data: { status } }),
  });

  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin-reviews"] });

  const setMut = useMutation({
    mutationFn: (v: { id: string; status: "pending" | "approved" | "rejected" }) => changeStatus({ data: v }),
    onSuccess: () => { toast.success("Review updated"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => removeReview({ data: { id } }),
    onSuccess: () => { toast.success("Review deleted"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setStatus(t.key)}
            className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", status === t.key ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Panel title="Customer reviews" description="Only published reviews appear on the shop and in Google search results.">
        {isLoading && <p className="p-4 text-sm text-muted-foreground">Loading…</p>}
        {error && <p className="p-4 text-sm text-destructive">{(error as Error).message}</p>}
        {data && data.length === 0 && <p className="p-4 text-sm text-muted-foreground">Nothing here yet.</p>}
        <ul className="divide-y divide-border">
          {(data ?? []).map((r) => (
            <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className={cn("size-3.5", i <= r.rating ? "fill-primary text-primary" : "text-muted-foreground/40")} />
                    ))}
                  </span>
                  <span className="text-sm font-bold">{r.title || r.author_name}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">{r.status}</span>
                </div>
                <p className="mt-1.5 whitespace-pre-line text-sm text-muted-foreground">{r.body}</p>
                {r.car_model && <p className="mt-2 text-sm">Car: {r.car_model}</p>}
                {r.photo_url && <img src={r.photo_url} alt="Customer-submitted accessory photo awaiting review" width={320} height={240} className="mt-3 max-w-full rounded-lg" />}
                <p className="mt-2 text-xs text-muted-foreground">
                  {r.author_name}
                  {r.author_email ? ` · ${r.author_email}` : ""} · {new Date(r.created_at).toLocaleString("en-NG")} · {r.products?.name ?? "product"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status !== "approved" && (
                  <Button size="sm" onClick={() => setMut.mutate({ id: r.id, status: "approved" })}>
                    <Check className="size-4" /> Publish
                  </Button>
                )}
                {r.status !== "rejected" && (
                  <Button size="sm" variant="outline" onClick={() => setMut.mutate({ id: r.id, status: "rejected" })}>
                    <X className="size-4" /> Hide
                  </Button>
                )}
                <Button size="icon" variant="ghost" title="Delete" onClick={() => delMut.mutate(r.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
