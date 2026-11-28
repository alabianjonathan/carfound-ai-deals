import { Link } from "@tanstack/react-router";
import { MapPin, Plus, Wrench } from "lucide-react";
import type { FitVerdict, Product } from "@/lib/types";
import { effectivePrice, saleIsActive, formatNaira, stockLabel } from "@/lib/format";
import { useCart } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { publicImageSrcSet } from "@/lib/responsive-image";
import { useSaleExpiry } from "@/lib/use-sale-expiry";

export function ProductCard({ product, fit, reason, className, priority }: { product: Product; fit?: FitVerdict | undefined; reason?: string | undefined; className?: string; priority?: boolean }) {
  const { addOne, adding } = useCart();
  useSaleExpiry(product.sale_ends_at);
  const onSale = saleIsActive(product);
  return (
    <article className={cn("surface-card surface-card-hover group flex flex-col overflow-hidden", className)}>
      <Link to="/product/$slug" params={{ slug: product.slug }} className="relative block aspect-square overflow-hidden bg-white">
        {product.image ? (
          <img
            src={product.image}
             srcSet={publicImageSrcSet(product.image)}
            alt={product.name}
            width={400}
            height={400}
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="size-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground text-xs">No image</div>
        )}
        {onSale && <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">Sale</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{product.category_name}</div>
        <Link to="/product/$slug" params={{ slug: product.slug }} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary">
          {product.name}
        </Link>
        {reason && <p className="text-xs leading-relaxed text-muted-foreground">{reason}</p>}
        {reason && <p className="text-xs font-semibold text-muted-foreground">{stockLabel(product.stock_status)}</p>}
        {product.installation_available && (
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground/70">
            <Wrench className="size-3" /> Installation available
          </span>
        )}
        {product.pickup_today_available && product.stock_status !== 'out_of_stock' && (
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
            <MapPin className="size-3" /> Pick up today in Ikeja
          </span>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <div className="text-base font-extrabold tracking-tight">{formatNaira(effectivePrice(product))}</div>
            {onSale && <div className="text-xs text-muted-foreground line-through">{formatNaira(product.price)}</div>}
          </div>
          <Button size="sm" variant="ink" className="h-10 min-w-11 shrink-0 rounded-lg px-3 sm:h-9" disabled={adding || product.stock_status === 'out_of_stock'} onClick={() => addOne(product.id)} aria-label={`Add ${product.name} to cart`}>
            <Plus className="size-3.5" /> Add
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4", className)}>{children}</div>;
}
