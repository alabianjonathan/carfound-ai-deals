import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearInstallEvents, getInstallInsights } from "@/lib/install.functions";
import { Panel, StatCard, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/install-banner")({ component: InstallAdmin });

const RANGES = [
  { key: "1", label: "24 hours" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "365", label: "1 year" },
];
const LABELS: Record<string, string> = {
  shown: "Saw banner",
  dismissed: "Closed banner",
  install_click: "Tapped Install",
  prompt_accepted: "Accepted install",
  prompt_declined: "Declined install",
  instructions_shown: "Saw instructions",
  installed: "Installed",
};
const PLATFORM: Record<string, string> = { ios: "iPhone", android: "Android", other: "Other" };
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

function InstallAdmin() {
  const qc = useQueryClient();
  const fetchInsights = useServerFn(getInstallInsights);
  const clear = useServerFn(clearInstallEvents);
  const [range, setRange] = useState("7");
  const { data: d, isLoading } = useQuery({ queryKey: ["admin-install", range], queryFn: () => fetchInsights({ data: { days: Number(range) } }) });
  const clearMut = useMutation({
    mutationFn: () => clear(),
    onSuccess: () => { toast.success("Install banner history cleared"); void qc.invalidateQueries({ queryKey: ["admin-install"] }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const v = (n?: number) => (isLoading ? "…" : (n ?? 0).toLocaleString());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-border bg-card p-0.5">
          {RANGES.map((r) => (
            <button key={r.key} onClick={() => setRange(r.key)} className={cn("rounded-md px-3 py-1.5 text-xs font-bold", range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{r.label}</button>
          ))}
        </div>
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => { if (confirm("Delete all install banner history? This cannot be undone.")) clearMut.mutate(); }}>
          <Trash2 className="size-4" /> Clear
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Saw banner" value={v(d?.shown)} hint="phone visits (once per visit)" tone="primary" />
        <StatCard label="Closed banner" value={v(d?.dismissed)} hint={`${d ? pct(d.dismissed, d.shown) : "—"} of views`} />
        <StatCard label="Tapped Install" value={v(d?.installClicks)} hint={`${d ? pct(d.installClicks, d.shown) : "—"} of views`} />
        <StatCard label="Installed" value={v((d?.accepted ?? 0) + (d?.installed ?? 0))} hint={`${v(d?.instructions)} saw add-to-home-screen steps`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="By phone type" description="iPhones can't confirm installs, so they show instructions instead.">
          <Table head={<tr><th className={th}>Phone</th><th className={cn(th, "text-right")}>Saw</th><th className={cn(th, "text-right")}>Closed</th><th className={cn(th, "text-right")}>Install taps</th><th className={cn(th, "text-right")}>Installed</th></tr>}>
            {d?.platforms.map((p) => (
              <tr key={p.platform}>
                <td className={cn(td, "font-semibold")}>{PLATFORM[p.platform]}</td>
                <td className={cn(td, "text-right")}>{p.shown}</td>
                <td className={cn(td, "text-right")}>{p.dismissed}</td>
                <td className={cn(td, "text-right")}>{p.installClicks}</td>
                <td className={cn(td, "text-right")}>{p.accepted}</td>
              </tr>
            ))}
          </Table>
        </Panel>
        <Panel title="Per day" description="Daily totals, newest first.">
          <Table head={<tr><th className={th}>Day</th><th className={cn(th, "text-right")}>Saw</th><th className={cn(th, "text-right")}>Closed</th><th className={cn(th, "text-right")}>Install taps</th></tr>}>
            {d?.byDay.map((x) => (
              <tr key={x.day}>
                <td className={cn(td, "font-semibold")}>{x.day}</td>
                <td className={cn(td, "text-right")}>{x.shown}</td>
                <td className={cn(td, "text-right")}>{x.dismissed}</td>
                <td className={cn(td, "text-right")}>{x.installClicks}</td>
              </tr>
            ))}
            {!isLoading && !d?.byDay.length && <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">Nothing recorded yet.</td></tr>}
          </Table>
        </Panel>
      </div>

      <Panel title="Latest activity" description="The 100 most recent banner events.">
        <Table head={<tr><th className={th}>When</th><th className={th}>Action</th><th className={th}>Phone</th><th className={th}>Page</th></tr>}>
          {d?.recent.map((r) => (
            <tr key={r.id}>
              <td className={cn(td, "whitespace-nowrap text-xs text-muted-foreground")}>{new Date(r.created_at).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
              <td className={td}>{LABELS[r.event] ?? r.event}</td>
              <td className={td}>{PLATFORM[r.platform ?? "other"] ?? "—"}</td>
              <td className={td}>{r.page_path ?? "—"}</td>
            </tr>
          ))}
          {!isLoading && !d?.recent.length && <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No banner activity yet.</td></tr>}
        </Table>
      </Panel>
    </div>
  );
}
