import { Link } from "@tanstack/react-router";
import { Home, Search, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "@/lib/session";

const TABS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/shop", label: "Shop", icon: Search },
  { to: "/assistant", label: "AI shopper", icon: Sparkles },
] as const;

export function MobileTabBar() {
  const { cart } = useCart();
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="container-page grid grid-cols-4">
        {TABS.map((t) => (
          <li key={t.to}>
            <Link
              to={t.to}
              activeOptions={{ exact: t.to === "/" }}
              className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors"
              activeProps={{ className: "text-primary" }}
            >
              <t.icon className="size-5" />
              {t.label}
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/cart"
            className="relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors"
            activeProps={{ className: "text-primary" }}
          >
            <span className="relative">
              <ShoppingBag className="size-5" />
              {cart.count > 0 && (
                <span className="absolute -right-2 -top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cart.count}
                </span>
              )}
            </span>
            Cart
          </Link>
        </li>
      </ul>
    </nav>
  );
}
