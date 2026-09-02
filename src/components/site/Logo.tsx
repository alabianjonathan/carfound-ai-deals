import logoIcon from "@/assets/logo-icon.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img src={logoIcon.url} alt="" width={36} height={36} className="size-9 rounded-[10px]" />
      {!compact && (
        <span className="text-[1.15rem] font-extrabold tracking-tight leading-none">
          CarAccessories<span className="text-primary">.ng</span>
        </span>
      )}
    </span>
  );
}
