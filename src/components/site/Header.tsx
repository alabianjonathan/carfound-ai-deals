import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Car, ChevronRight, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import { Logo } from "./Logo";
import { VehicleSelector } from "./VehicleSelector";
import { useCart, useVehicle } from "@/lib/session";
import { vehicleLabel } from "@/lib/format";
import { useSiteSettings } from "@/lib/site-settings";
import { parseMenu } from "@/lib/menu";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function VehicleDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold tracking-tight">Which car do you drive?</DialogTitle>
          <DialogDescription>We'll remember it while you shop and only show accessories that fit.</DialogDescription>
        </DialogHeader>
        <VehicleSelector
          layout="stack"
          submitLabel="Save my car"
          onSelect={(v) => {
            onOpenChange(false);
            void navigate({ to: "/$slug", params: { slug: `${v.makeSlug}-${v.modelSlug}-accessories` }, search: v.year ? { year: v.year } : {} });
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

export function VehicleChip({ className }: { className?: string }) {
  const { vehicle, setVehicle, hydrated } = useVehicle();
  const [open, setOpen] = useState(false);
  if (!hydrated) return <span className={cn("h-9 w-40 rounded-full bg-secondary", className)} />;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors sm:h-9 sm:px-3",
          vehicle ? "border-primary/30 bg-primary-soft text-foreground hover:border-primary" : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground",
          className,
        )}
      >
        <Car className={cn("size-4", vehicle ? "text-primary" : "")} />
        {vehicle ? (
          <span>
            <span className="hidden text-muted-foreground sm:inline">Shopping for: </span>
            {vehicleLabel(vehicle)}
          </span>
        ) : (
          <span>Select your car</span>
        )}
        <ChevronRight className="size-3.5 opacity-60" />
      </button>
      {vehicle && (
        <button type="button" onClick={() => setVehicle(null)} className="hidden text-xs text-muted-foreground underline-offset-2 hover:underline sm:inline" aria-label="Clear vehicle">
          Clear
        </button>
      )}
      <VehicleDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function Header() {
  const { cart } = useCart();
  const settings = useSiteSettings();
  const NAV = parseMenu(settings["header_menu"]);
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-2 overflow-hidden sm:gap-4">
        <Link to="/" className="min-w-0 shrink overflow-hidden" aria-label="CarAccessories.ng home">
          <Logo />
        </Link>
        <nav className="hidden shrink-0 items-center gap-1 md:flex">
          {NAV.map((n, i) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-foreground/70 transition-colors hover:bg-accent hover:text-foreground",
                i > 1 && "hidden lg:inline-flex",
              )}
              activeProps={{ className: "text-foreground bg-accent" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <VehicleChip />
          </div>
          <Button asChild variant="soft" size="sm" className="hidden h-9 rounded-full sm:inline-flex">
            <Link to="/assistant">
              <Sparkles className="size-4" /> AI shopper
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="rounded-full" aria-label="Search">
            <Link to="/shop">
              <Search className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="relative rounded-full" aria-label={`Cart, ${cart.count} items`}>
            <Link to="/cart">
              <ShoppingBag className="size-5" />
              {cart.count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{cart.count}</span>
              )}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu">
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>
      {menu && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <div className="flex items-center gap-2 pb-2 md:hidden">
              <VehicleChip />
            </div>
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setMenu(false)} className="flex min-h-12 items-center rounded-lg px-3 text-base font-semibold hover:bg-accent">
                {n.label}
              </Link>
            ))}
            <Link to="/assistant" onClick={() => setMenu(false)} className="flex min-h-12 items-center rounded-lg px-3 text-base font-semibold text-primary hover:bg-accent">
              AI shopping assistant
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
