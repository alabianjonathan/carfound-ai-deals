import { AlertTriangle, Check, HelpCircle, ShieldCheck, X } from "lucide-react";
import type { FitVerdict } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<FitVerdict, { label: string; className: string; Icon: typeof Check }> = {
  fits: { label: "Fits your car", className: "fit-yes", Icon: Check },
  universal: { label: "Universal fit", className: "fit-maybe", Icon: AlertTriangle },
  not_compatible: { label: "Not compatible", className: "fit-no", Icon: X },
  unknown: { label: "Select your car to check fit", className: "bg-muted text-muted-foreground", Icon: HelpCircle },
};

const MUST_HAVE = { label: "Must have", className: "bg-primary/10 text-primary", Icon: ShieldCheck };

export function FitBadge({ fit, size = "sm", className, longLabel, mustHave }: { fit: FitVerdict; size?: "sm" | "md"; className?: string; longLabel?: boolean; mustHave?: boolean }) {
  const c = mustHave && fit !== "not_compatible" ? MUST_HAVE : CONFIG[fit];
  const label = !mustHave && longLabel && fit === "universal" ? "Universal fit — please confirm specifications" : c.label;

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
