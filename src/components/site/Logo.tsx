import logoIcon from "@/assets/logo-icon.png.asset.json";
import logoLockup from "@/assets/logo-lockup.webp.asset.json";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/lib/site-settings";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const settings = useSiteSettings();
  const customLockup = settings["logo_url"]?.trim();
  const customIcon = settings["logo_icon_url"]?.trim();

  if (compact) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <img src={customIcon || logoIcon.url} alt="CarAccessories.ng" width={48} height={48} className="size-11 object-contain" />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src={customLockup || logoLockup.url}
        alt="CarAccessories.ng — Your car. Your style."
        width={800}
        height={169}
        fetchPriority="high"
        decoding="async"
        className="h-12 w-auto max-w-full object-contain sm:h-14"
      />
    </span>
  );
}
