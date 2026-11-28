import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Car, CarFront, Flower2, Siren, Truck, Users, Wallet, Wrench } from "lucide-react";
import { COLLECTIONS, type CollectionMeta } from "@/lib/collections";
import { cn } from "@/lib/utils";

const ICONS = { Siren, Flower2, Wrench, Car, Wallet, BadgeCheck, Truck, CarFront, Users } as const;

export function CollectionLinks({ exclude, className, compact }: { exclude?: string | undefined; className?: string | undefined; compact?: boolean | undefined }) {
  const items: CollectionMeta[] = COLLECTIONS.filter((c) => c.slug !== exclude);
  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3", compact && "lg:grid-cols-4", className)}>
      {items.map((c) => {
        const Icon = ICONS[c.icon];
        return (
          <Link key={c.slug} to={c.topLevel ? "/$slug" : "/collections/$slug"} params={{ slug: c.slug }} className="surface-card surface-card-hover group flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-tight">{c.label}</span>
              {!compact && <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{c.description.includes("{{") ? "Compare options, current prices and vehicle details." : c.description}</span>}
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        );
      })}
    </div>
  );
}
