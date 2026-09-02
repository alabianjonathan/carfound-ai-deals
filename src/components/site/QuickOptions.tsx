import { Link } from "@tanstack/react-router";
import { Armchair, Car, Gem, ShieldCheck, Smile, Sparkles, SprayCan, Wallet } from "lucide-react";
import type { Goal } from "@/lib/recommend.server";

export const QUICK_OPTIONS: { label: string; goal: Goal | null; to: "/assistant" | "/budget" | "/new-car"; Icon: typeof Car; hint: string }[] = [
  { label: "Interior Upgrade", goal: "interior", to: "/assistant", Icon: Armchair, hint: "Seat covers, mats, trims" },
  { label: "Safety", goal: "safety", to: "/assistant", Icon: ShieldCheck, hint: "Extinguisher, kits, locks" },
  { label: "Comfort", goal: "comfort", to: "/assistant", Icon: Smile, hint: "Armrests, scents, cushions" },
  { label: "Cleaning", goal: "cleaning", to: "/assistant", Icon: SprayCan, hint: "Wash, polish, vacuum" },
  { label: "Technology", goal: "technology", to: "/assistant", Icon: Sparkles, hint: "Chargers, LED, gadgets" },
  { label: "New Car Essentials", goal: null, to: "/new-car", Icon: Car, hint: "Starter pack for a new car" },
  { label: "Make My Car Look Premium", goal: "premium", to: "/assistant", Icon: Gem, hint: "Luxury finish upgrades" },
  { label: "Shop Within My Budget", goal: null, to: "/budget", Icon: Wallet, hint: "Best bundle for your naira" },
];

export function QuickOptions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {QUICK_OPTIONS.map((o) => (
        <Link
          key={o.label}
          to={o.to}
          search={o.goal ? { goal: o.goal } : {}}
          className="surface-card surface-card-hover group flex flex-col gap-3 p-4"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <o.Icon className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-bold leading-tight">{o.label}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{o.hint}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
