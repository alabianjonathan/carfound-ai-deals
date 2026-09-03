import logoIcon from "@/assets/logo-icon.png.asset.json";
import logoLockup from "@/assets/logo-lockup.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <img src={logoIcon.url} alt="CarAccessories.ng" width={36} height={36} className="size-9 object-contain" />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src={logoLockup.url}
        alt="CarAccessories.ng — Your car. Your style."
        width={1400}
        height={262}
        className="h-8 w-auto max-w-full object-contain sm:h-9"
      />
    </span>
  );
}
