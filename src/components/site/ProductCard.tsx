import { Link } from "@tanstack/react-router";
import type { FitVerdict } from "@/lib/types";
import type { CardItem } from "@/lib/lean-product";
import { effectivePrice, saleIsActive, formatNaira, stockLabel } from "@/lib/format";
import { useCart } from "@/lib/session";
import { cn } from "@/lib/utils";
import { publicImageAt } from "@/lib/responsive-image";
import { useSaleExpiry } from "@/lib/use-sale-expiry";

/**
 * Lean list card: name, price, old price, one 400px WebP thumbnail, stock label and link.
 * Long descriptions, galleries and decorative icons stay off list pages to keep HTML small.
 */
export function ProductCard({ product, reason, className, priority }: { product: CardItem; fit?: FitVerdict | undefined; reason?: string | undefined; className?: string; priority?: boolean }) {
  const { addOne, adding } = useCart();
  useSaleExpiry(product.sale_ends_at);
  const onSale = saleIsActive(product);
  const out = product.stock_status === "out_of_stock";
  const stock = !out && product.pickup_today_available ? "Pick up today in Ikeja" : stockLabel(product.stock_status);
  return (
    <article className={cn("product-card group", className)}>
      <Link to="/product/$slug" params={{ slug: product.slug }} className="product-card-media">
        {product.image ? (
          <img src={publicImageAt(product.image, 400)} alt={product.name} width={400} height={400} loading={priority ? "eager" : "lazy"} {...(priority ? { fetchPriority: "high" as const } : {})} decoding="async" />
        ) : (
          <span className="text-xs text-muted-foreground">No image</span>
        )}
        {onSale && <span className="product-card-sale">Sale</span>}
      </Link>
      <div className="product-card-body">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="product-card-name">
          {product.name}
        </Link>
        {reason && <p className="text-xs leading-relaxed text-muted-foreground">{reason}</p>}
        <p className={out ? "product-card-stock" : "product-card-stock text-success"}>{stock}</p>
        <div className="product-card-foot">
          <div>
            <div className="text-base font-extrabold tracking-tight">{formatNaira(effectivePrice(product))}</div>
            {onSale && <div className="text-xs text-muted-foreground line-through">{formatNaira(product.price)}</div>}
          </div>
          <button type="button" className="product-card-add" disabled={adding || out} onClick={() => addOne(product.id)} aria-label={`Add ${product.name} to cart`}>
            + Add
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4", className)}>{children}</div>;
}
