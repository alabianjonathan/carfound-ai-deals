import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearNotFoundHits, getNotFoundInsights } from "@/lib/not-found.functions";
import { Panel, StatCard, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/not-found")({ component: NotFoundAdmin });

const RANGES = [7, 30, 90, 365];
const when = (iso: string) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function NotFoundAdmin() {
  const qc = useQueryClient();
  const fetchInsights = useServerFn(getNotFoundInsights);
  const clear = useServerFn(clearNotFoundHits);
  const [days, setDays] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-not-found", days],
    queryFn: () => fetchInsights({ data: { days } }),
  });
  const clearMut = useMutation({
    mutationFn: () => clear(),
    onSuccess: () => {
      toast.success("Missing page log cleared");
      void qc.invalidateQueries({ queryKey: ["admin-not-found"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Missing pages (404s)</h1>
          <p className="text-sm text-muted-foreground">Broken links visitors land on. Fix or redirect the top ones to recover lost traffic.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={cn("rounded-lg border px-3 py-1.5 text-sm", days === d ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent")}
            >
              {d} days
            </button>
          ))}
          <Button variant="outline" size="sm" onClick={() => clearMut.mutate()} disabled={clearMut.isPending}>
            <Trash2 className="mr-1.5 h-4 w-4" /> Clear
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Missing page visits" value={isLoading ? "…" : (data?.total ?? 0).toLocaleString()} />
        <StatCard label="Distinct broken URLs" value={isLoading ? "…" : (data?.byPath.length ?? 0).toLocaleString()} />
        <StatCard label="Range" value={`Last ${days} days`} />
      </div>

      <Panel title="Most requested missing URLs">
        <Table head={<tr><th className={th}>URL</th><th className={cn(th, "text-right")}>Hits</th></tr>}>
          {(data?.byPath ?? []).map((r) => (
            <tr key={r.name} className="border-t">
              <td className={td}><span className="break-all font-mono text-xs">{r.name}</span></td>
              <td className={cn(td, "text-right")}>{r.count}</td>
            </tr>
          ))}
          {!isLoading && (data?.byPath.length ?? 0) === 0 && (
            <tr>
              <td className="p-4 text-sm text-muted-foreground" colSpan={2}>
                No missing page visits recorded in this range.
              </td>
            </tr>
          )}
        </Table>
      </Panel>

      <Panel title="Where they came from">
        <Table head={<tr><th className={th}>Referrer</th><th className={cn(th, "text-right")}>Hits</th></tr>}>
          {(data?.byReferrer ?? []).map((r) => (
            <tr key={r.name} className="border-t">
              <td className={td}><span className="break-all text-xs">{r.name}</span></td>
              <td className={cn(td, "text-right")}>{r.count}</td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="Recent hits">
        <Table head={<tr><th className={th}>When</th><th className={th}>URL</th><th className={th}>Referrer</th></tr>}>
          {(data?.recent ?? []).map((r) => (
            <tr key={r.id} className="border-t">
              <td className={td}><span className="whitespace-nowrap text-xs">{when(r.created_at)}</span></td>
              <td className={td}><span className="break-all font-mono text-xs">{r.path}</span></td>
              <td className={td}><span className="break-all text-xs text-muted-foreground">{r.referrer ?? "—"}</span></td>
            </tr>
          ))}
        </Table>
      </Panel>
    </div>
  );
}
