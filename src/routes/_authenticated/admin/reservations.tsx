import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { listStoreReservations, RESERVATION_STATUSES, updateStoreReservationStatus, type ReservationStatus } from "@/lib/reservations.functions";
import { Panel, StatCard, Table, td, th } from "@/components/admin/AdminUi";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/reservations")({
  head: () => ({ meta: [{ title: "Store Reservations — CarAccessories.ng" }, { name: "description", content: "Manage Ikeja store pickup reservations." }, { property: "og:title", content: "Store Reservations — CarAccessories.ng" }, { property: "og:description", content: "Manage Ikeja store pickup reservations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: ReservationsAdmin,
});

const labels: Record<ReservationStatus, string> = { new: "New", confirmed: "Confirmed", ready: "Ready", collected: "Collected", cancelled: "Cancelled", expired: "Expired" };
const formatDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
const formatTime = (value: string) => new Date(value).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function ReservationsAdmin() {
  const [status, setStatus] = useState<"all" | ReservationStatus>("all");
  const list = useServerFn(listStoreReservations);
  const update = useServerFn(updateStoreReservationStatus);
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["admin-reservations", status], queryFn: () => list({ data: { status } }) });
  const mutation = useMutation({ mutationFn: (value: { id: string; status: ReservationStatus }) => update({ data: value }), onSuccess: () => { toast.success("Reservation updated"); void qc.invalidateQueries({ queryKey: ["admin-reservations"] }); }, onError: (e) => toast.error((e as Error).message) });
  const count = (value: ReservationStatus) => data.filter((r) => r.status === value).length;

  return <div className="space-y-6">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard label="Reservations" value={isLoading ? "…" : data.length} hint="in the current view" tone="primary" />
      <StatCard label="New" value={isLoading ? "…" : count("new")} hint="need confirmation" tone="warning" />
      <StatCard label="Ready" value={isLoading ? "…" : count("ready")} hint="prepared for pickup" />
      <StatCard label="Collected" value={isLoading ? "…" : count("collected")} hint="recorded store sales" />
    </div>
    <Panel title="Store reservations" description="Reservations are recorded before any WhatsApp follow-up." action={<select aria-label="Filter reservations" className="h-9 rounded-lg border border-input bg-background px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}><option value="all">All statuses</option>{RESERVATION_STATUSES.map((s) => <option key={s} value={s}>{labels[s]}</option>)}</select>}>
      <Table head={<><th className={th}>Reference / customer</th><th className={th}>Product</th><th className={th}>Visit</th><th className={th}>Status</th></>}>
        {data.map((r) => {
          const product = Array.isArray(r.products) ? r.products[0] : r.products;
          return <tr key={r.id}>
            <td className={td}><div className="font-extrabold">{r.reference}</div><div>{r.customer_name} · <a href={`tel:${r.phone}`} className="text-primary hover:underline">{r.phone}</a></div><div className="text-xs text-muted-foreground">{formatTime(r.created_at)}</div></td>
            <td className={td}>{product ? <Link to="/product/$slug" params={{ slug: product.slug }} className="font-semibold hover:text-primary">{product.name}</Link> : "Product unavailable"}<div className="text-xs text-muted-foreground">Qty {r.quantity}{r.vehicle_note ? ` · ${r.vehicle_note}` : ""}</div></td>
            <td className={cn(td, "whitespace-nowrap")}>{formatDate(r.intended_visit_date)}</td>
            <td className={td}><select aria-label={`Status for ${r.reference}`} className="h-9 rounded-lg border border-input bg-background px-2 text-sm font-semibold" value={r.status} disabled={mutation.isPending} onChange={(e) => mutation.mutate({ id: r.id, status: e.target.value as ReservationStatus })}>{RESERVATION_STATUSES.map((s) => <option key={s} value={s}>{labels[s]}</option>)}</select></td>
          </tr>;
        })}
        {!isLoading && data.length === 0 ? <tr><td colSpan={4} className="py-10 text-center text-sm text-muted-foreground">No reservations match this status.</td></tr> : null}
      </Table>
    </Panel>
  </div>;
}