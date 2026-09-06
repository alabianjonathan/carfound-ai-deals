import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearSearchLogs, getSearchInsights } from "@/lib/admin.functions";
import { formatNaira } from "@/lib/format";
import { Panel, StatCard, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/searches")({ component: SearchesAdmin });

type RangeKey = "today" | "yesterday" | "7" | "30" | "90" | "365";
const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "365", label: "1 year" },
];
const LAGOS_OFFSET_MS = 60 * 60_000; // UTC+1, no DST

/** Start of a Lagos calendar day, shifted by `daysAgo`, as an ISO timestamp. */
function lagosDayStart(daysAgo: number) {
  const nowLagos = Date.now() + LAGOS_OFFSET_MS;
  const midnightLagos = Math.floor(nowLagos / 86_400_000) * 86_400_000 - daysAgo * 86_400_000;
  return new Date(midnightLagos - LAGOS_OFFSET_MS).toISOString();
}

function rangeInput(key: RangeKey): { days?: number; from?: string; to?: string } {
  if (key === "today") return { from: lagosDayStart(0) };
  if (key === "yesterday") return { from: lagosDayStart(1), to: lagosDayStart(0) };
  return { days: Number(key) };
}
const rangeHint = (key: RangeKey) => (key === "today" ? "today" : key === "yesterday" ? "yesterday" : `last ${key} days`);

const when = (iso: string) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const titleCase = (s: string) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function SearchesAdmin() {
  const qc = useQueryClient();
  const fetchInsights = useServerFn(getSearchInsights);
  const clear = useServerFn(clearSearchLogs);
  const [range, setRange] = useState<RangeKey>("today");
  const [q, setQ] = useState("");
  const { data: d, isLoading } = useQuery({
    queryKey: ["admin-searches", range, q],
    queryFn: () => fetchInsights({ data: { ...rangeInput(range), q: q || undefined } }),
  });
  const clearMut = useMutation({
    mutationFn: () => clear(),
    onSuccess: () => {
      toast.success("Search history cleared");
      void qc.invalidateQueries({ queryKey: ["admin-searches"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const v = (n?: number) => (isLoading ? "…" : (n ?? 0).toLocaleString());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-border bg-card p-0.5">
          {RANGES.map((r) => (
            <button key={r.key} onClick={() => setRange(r.key)} className={cn("rounded-md px-3 py-1.5 text-xs font-bold", range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {r.label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter searches…" className="pl-9" />
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            if (confirm("Delete the entire search history? This cannot be undone.")) clearMut.mutate();
          }}
        >
          <Trash2 className="size-4" /> Clear
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Searches" value={v(d?.total)} hint={`${rangeHint(range)} · ${v(d?.allTime)} all time`} />
        <StatCard label="Unique phrases" value={v(d?.unique)} hint="different things people typed" tone="primary" />
        <StatCard label="No results" value={v(d?.zeroResults)} hint="searches that found nothing" {...(d && d.zeroResults > 0 ? { tone: "warning" as const } : {})} />
        <StatCard label="With a car chosen" value={isLoading ? "…" : d?.topVehicles.reduce((n, x) => n + x.count, 0).toLocaleString()} hint="searches tied to a vehicle" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Most searched" description="What shoppers type most often into the AI shopper.">
          <Table head={<tr><th className={th}>Search</th><th className={cn(th, "text-right")}>Times</th><th className={cn(th, "text-right")}>Last</th></tr>}>
            {d?.top.map((t) => (
              <tr key={t.term}>
                <td className={cn(td, "font-semibold")}>{t.term}</td>
                <td className={cn(td, "text-right")}>{t.count}</td>
                <td className={cn(td, "text-right text-xs text-muted-foreground")}>{when(t.last)}</td>
              </tr>
            ))}
            {!isLoading && !d?.top.length && <tr><td colSpan={3} className="py-6 text-center text-sm text-muted-foreground">No searches yet in this period.</td></tr>}
          </Table>
        </Panel>

        <div className="space-y-6">
          <Panel title="Searches with no results" description="Products people want that you may not stock yet — good ideas for new listings.">
            <Table head={<tr><th className={th}>Search</th><th className={cn(th, "text-right")}>Times</th></tr>}>
              {d?.noResults.map((t) => (
                <tr key={t.term}>
                  <td className={cn(td, "font-semibold")}>{t.term}</td>
                  <td className={cn(td, "text-right")}>{t.zero}</td>
                </tr>
              ))}
              {!isLoading && !d?.noResults.length && <tr><td colSpan={2} className="py-6 text-center text-sm text-muted-foreground">Every search found something. Nice.</td></tr>}
            </Table>
          </Panel>
          <Panel title="Popular vehicles" description="Cars shoppers pick when searching.">
            <Table head={<tr><th className={th}>Vehicle</th><th className={cn(th, "text-right")}>Searches</th></tr>}>
              {d?.topVehicles.map((x) => (
                <tr key={x.vehicle}>
                  <td className={cn(td, "font-semibold")}>{titleCase(x.vehicle)}</td>
                  <td className={cn(td, "text-right")}>{x.count}</td>
                </tr>
              ))}
              {!isLoading && !d?.topVehicles.length && <tr><td colSpan={2} className="py-6 text-center text-sm text-muted-foreground">No vehicle-specific searches yet.</td></tr>}
            </Table>
          </Panel>
        </div>
      </div>

      <Panel title="Latest searches" description="The 100 most recent, newest first.">
        <Table head={<tr><th className={th}>When</th><th className={th}>Search</th><th className={th}>Vehicle</th><th className={th}>Budget</th><th className={cn(th, "text-right")}>Results</th><th className={th}>From</th></tr>}>
          {d?.recent.map((r) => (
            <tr key={r.id}>
              <td className={cn(td, "whitespace-nowrap text-xs text-muted-foreground")}>{when(r.created_at)}</td>
              <td className={cn(td, "font-semibold")}>{r.query}</td>
              <td className={cn(td, "text-xs")}>{r.make_slug ? `${titleCase([r.make_slug, r.model_slug].filter(Boolean).join(" "))}${r.year ? ` ${r.year}` : ""}` : "—"}</td>
              <td className={cn(td, "text-xs")}>{r.budget ? formatNaira(r.budget) : "—"}</td>
              <td className={cn(td, "text-right", r.results_count === 0 && "font-bold text-destructive")}>{r.results_count}</td>
              <td className={cn(td, "text-xs text-muted-foreground")}>{r.source === "new-car" ? "New car" : "AI shopper"}</td>
            </tr>
          ))}
          {!isLoading && !d?.recent.length && <tr><td colSpan={6} className="py-6 text-center text-sm text-muted-foreground">Nothing yet — searches appear here as soon as shoppers use the AI shopper.</td></tr>}
        </Table>
      </Panel>
    </div>
  );
}
