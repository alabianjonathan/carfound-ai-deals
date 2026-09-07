import { AlertTriangle, Check, Globe, Sparkles, ShieldCheck, X } from "lucide-react";
import type { FitVerdict, Product } from "@/lib/types";
import { isSafetyEssential, purposeBadge, SAFETY_BADGE_LABEL } from "@/lib/fit";
import { cn } from "@/lib/utils";

/** Three shopper-facing fitment levels. "unknown" is never dressed up as a confirmed fit. */
const CONFIG: Record<FitVerdict, { label: string; className: string; Icon: typeof Check }> = {
  fits: { label: "Confirmed fit", className: "fit-yes", Icon: Check },
  universal: { label: "Universal fit", className: "fit-universal", Icon: Globe },
  not_compatible: { label: "Not compatible", className: "fit-no", Icon: X },
  unknown: { label: "Confirm before ordering", className: "fit-maybe", Icon: AlertTriangle },
};

const MUST_HAVE = { label: "Must have", className: "bg-primary/10 text-primary", Icon: ShieldCheck };

export function FitBadge({
  fit,
  size = "sm",
  className,
  longLabel,
  mustHave,
  product,
  vehicleSelected,
}: {
  fit: FitVerdict;
  size?: "sm" | "md";
  className?: string;
  longLabel?: boolean;
  mustHave?: boolean;
  product?: Pick<Product, "category_slug"> | undefined;
  /** When a car is selected we show the real fitment level instead of a generic purpose label. */
  vehicleSelected?: boolean;
}) {
  const safety = mustHave || (product ? isSafetyEssential(product) : false);
  let c = safety && fit !== "not_compatible" ? MUST_HAVE : CONFIG[fit];
  let label = !safety && longLabel && fit === "universal" ? "Universal fit — dimensions may need checking" : c.label;

  // No vehicle selected: show what the product is for instead of a vague prompt.
  if (!safety && !vehicleSelected && product && (fit === "unknown" || fit === "universal")) {
    const p = purposeBadge(product);
    c = { label: p.label, className: "bg-secondary text-foreground/70", Icon: Sparkles };
    label = p.label;
  } else if (safety && fit !== "not_compatible" && product) {
    label = SAFETY_BADGE_LABEL;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-3 py-1.5 text-sm",
        c.className,
        className,
      )}
    >
      <c.Icon className={size === "sm" ? "size-3" : "size-4"} strokeWidth={2.5} />
      {label}
    </span>
  );
}
