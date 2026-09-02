import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ title, description, action, children, className }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-border bg-card shadow-card", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
          <div>
            {title && <h2 className="text-sm font-extrabold">{title}</h2>}
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function StatCard({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "primary" | "warning" }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4 shadow-card", tone === "warning" && "border-warning/50 bg-warning-soft")}>
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-2xl font-extrabold tracking-tight", tone === "primary" && "text-primary")}>{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export const fieldCls = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm";

export function StatusPill({ status }: { status: string }) {
  const live = status === "published" || status === "active";
  return <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase", live ? "bg-success-soft text-success" : "bg-secondary text-muted-foreground")}>{status}</span>;
}

export function Table({ head, children }: { head: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-card">
      <table className="w-full text-sm">
        <thead className="bg-secondary/60 text-left text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export const th = "px-4 py-2.5 font-bold";
export const td = "px-4 py-2.5 align-middle";
