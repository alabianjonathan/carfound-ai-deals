import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearWhatsAppClicks, getWhatsAppInsights } from "@/lib/whatsapp.functions";
import { Panel, StatCard, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/whatsapp")({ component: WhatsAppAdmin });

type RangeKey = "today" | "yesterday" | "7" | "30" | "90" | "365";
const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "365", label: "1 year" },
];
const LAGOS_OFFSET_MS = 60 * 60_000;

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

function WhatsAppAdmin() {
  const qc = useQueryClient();
  const fetchInsights = useServerFn(getWhatsAppInsights);
  const clear = useServerFn(clearWhatsAppClicks);
  const [range, setRange] = useState<RangeKey>("today");

  const { data: d, isLoading } = useQuery({
    queryKey: ["admin-whatsapp", range],
    queryFn: () => fetchInsights({ data: rangeInput(range) }),
  });
  const clearMut = useMutation({
    mutationFn: () => clear(),
    onSuccess: () => {
      toast.success("WhatsApp click history cleared");
      void qc.invalidateQueries({ queryKey: ["admin-whatsapp"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const v = (n?: number) => (isLoading ? "…" : (n ?? 0).toLocaleString());
  const busiestDay = d?.byDay.slice().sort((a, b) => b.count - a.count)[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-border bg-card p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-bold", range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {r.label}
            </button>
          ))}
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => {
            if (confirm("Delete all WhatsApp click history? This cannot be undone.")) clearMut.mutate();
          }}
        >
          <Trash2 className="size-4" /> Clear
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Enquiries started" value={v(d?.total)} hint={`${rangeHint(range)} · ${v(d?.allTime)} all time`} tone="primary" />
        <StatCard label="Pages sending chats" value={v(d?.byPage.length)} hint="different pages people chat from" />
        <StatCard label="Product enquiries" value={v(d?.byProduct.reduce((n, x) => n + x.count, 0))} hint="chats started on a product page" />
        <StatCard label="Busiest day" value={busiestDay ? busiestDay.count.toLocaleString() : isLoading ? "…" : "0"} hint={busiestDay ? busiestDay.day : "no chats yet"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Pages that drive chats" description="Where shoppers are when they tap WhatsApp.">
          <Table head={<tr><th className={th}>Page</th><th className={cn(th, "text-right")}>Chats</th></tr>}>
            {d?.byPage.map((x) => (
              <tr key={x.name}>
                <td className={cn(td, "font-semibold")}>{x.name}</td>
                <td className={cn(td, "text-right")}>{x.count}</td>
              </tr>
            ))}
            {!isLoading && !d?.byPage.length && <tr><td colSpan={2} className="py-6 text-center text-sm text-muted-foreground">No chats yet in this period.</td></tr>}
          </Table>
        </Panel>

        <div className="space-y-6">
          <Panel title="Products people ask about" description="Chats started while viewing a product.">
            <Table head={<tr><th className={th}>Product</th><th className={cn(th, "text-right")}>Chats</th></tr>}>
              {d?.byProduct.map((x) => (
                <tr key={x.name}>
                  <td className={cn(td, "font-semibold")}>{x.name.replace(/-/g, " ")}</td>
                  <td className={cn(td, "text-right")}>{x.count}</td>
                </tr>
              ))}
              {!isLoading && !d?.byProduct.length && <tr><td colSpan={2} className="py-6 text-center text-sm text-muted-foreground">No product-page chats yet.</td></tr>}
            </Table>
          </Panel>
          <Panel title="Chats per day" description="Daily totals, newest first.">
            <Table head={<tr><th className={th}>Day</th><th className={cn(th, "text-right")}>Chats</th></tr>}>
              {d?.byDay.map((x) => (
                <tr key={x.day}>
                  <td className={cn(td, "font-semibold")}>{x.day}</td>
                  <td className={cn(td, "text-right")}>{x.count}</td>
                </tr>
              ))}
              {!isLoading && !d?.byDay.length && <tr><td colSpan={2} className="py-6 text-center text-sm text-muted-foreground">Nothing to show yet.</td></tr>}
            </Table>
          </Panel>
        </div>
      </div>

      <Panel title="Latest chats" description="The 100 most recent WhatsApp taps, newest first.">
        <Table head={<tr><th className={th}>When</th><th className={th}>Page</th><th className={th}>Product</th><th className={th}>Button</th></tr>}>
          {d?.recent.map((r) => (
            <tr key={r.id}>
              <td className={cn(td, "whitespace-nowrap text-xs text-muted-foreground")}>{when(r.created_at)}</td>
              <td className={td}>{r.page_path ?? "—"}</td>
              <td className={td}>{r.product_slug ? r.product_slug.replace(/-/g, " ") : "—"}</td>
              <td className={td}>{r.label ?? r.source}</td>
            </tr>
          ))}
          {!isLoading && !d?.recent.length && <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No WhatsApp chats recorded yet.</td></tr>}
        </Table>
      </Panel>
    </div>
  );
}
