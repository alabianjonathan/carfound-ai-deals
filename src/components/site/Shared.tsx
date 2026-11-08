import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const PAGE_SIZE = 20;

/** Slice a list for the given 1-based page. */
export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * size, current * size), page: current, pages, total: items.length };
}

/**
 * Crawlable page controls: every number and the prev/next arrows are real <a href="?page=N">
 * links rendered server-side, so search engines can walk the whole catalogue.
 */
export function Pagination({ page, pages, className, onPage }: { page: number; pages: number; className?: string | undefined; onPage?: ((p: number) => void) | undefined }) {
  if (pages <= 1) return null;
  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const btn = "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors";
  const searchFor = (n: number) => (((prev: Record<string, unknown>) => ({ ...prev, page: n > 1 ? n : undefined })) as never);
  // Screens without their own URL state (admin tables) fall back to buttons.
  if (onPage) {
    return (
      <nav aria-label="Pagination" className={cn("mt-8 flex flex-wrap items-center justify-center gap-1.5", className)}>
        {nums.map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="px-1 text-sm text-muted-foreground">…</span>
          ) : (
            <button key={n} type="button" aria-current={n === page ? "page" : undefined} className={cn(btn, n === page ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")} onClick={() => onPage(n)}>
              {n}
            </button>
          ),
        )}
      </nav>
    );
  }
  return (
    <nav aria-label="Pagination" className={cn("mt-8 flex flex-wrap items-center justify-center gap-1.5", className)}>
      {page > 1 ? (
        <Link to="." search={searchFor(page - 1)} activeOptions={{ includeSearch: true }} resetScroll rel="prev" className={cn(btn, "border-border hover:border-foreground/40")} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className={cn(btn, "border-border opacity-40")} aria-hidden="true">
          <ChevronLeft className="size-4" />
        </span>
      )}
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="px-1 text-sm text-muted-foreground">…</span>
        ) : (
          <Link
            to="."
            key={n}
            search={searchFor(n)}
            activeOptions={{ includeSearch: true }}
            resetScroll
            aria-current={n === page ? "page" : undefined}
            aria-label={`Page ${n}`}
            className={cn(btn, n === page ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}
          >
            {n}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link to="." search={searchFor(page + 1)} activeOptions={{ includeSearch: true }} resetScroll rel="next" className={cn(btn, "border-border hover:border-foreground/40")} aria-label="Next page">
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(btn, "border-border opacity-40")} aria-hidden="true">
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

export function SectionHeading({ eyebrow, title, description, action, className, as: Tag = "h2" }: { eyebrow?: string | undefined; title: string; description?: string | undefined; action?: React.ReactNode; className?: string | undefined; as?: "h1" | "h2" }) {
  return (
    <div className={cn("mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div>
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <Tag className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</Tag>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-nowrap items-center gap-1 overflow-x-auto whitespace-nowrap pb-1 text-xs text-muted-foreground [scrollbar-width:none] sm:flex-wrap sm:whitespace-normal">
      <Link to="/" className="hover:text-foreground">Home</Link>
      {items.map((it, i) => (
        <span key={i} className="flex shrink-0 items-center gap-1">
          <ChevronRight className="size-3" />
          {it.to ? (
            <a href={it.to} className="hover:text-foreground">{it.name}</a>
          ) : (
            <span className="font-semibold text-foreground">{it.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode | undefined }) {
  return (
    <div className="surface-card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-secondary", className)} />;
}
