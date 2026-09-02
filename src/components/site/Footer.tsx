import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const VEHICLE_LINKS = [
  ["toyota-camry-accessories", "Toyota Camry"],
  ["toyota-corolla-accessories", "Toyota Corolla"],
  ["toyota-highlander-accessories", "Toyota Highlander"],
  ["toyota-rav4-accessories", "Toyota RAV4"],
  ["lexus-rx350-accessories", "Lexus RX350"],
  ["lexus-es350-accessories", "Lexus ES350"],
  ["honda-accord-accessories", "Honda Accord"],
  ["mercedes-benz-c-class-accessories", "Mercedes-Benz C-Class"],
] as const;

const CATEGORY_LINKS = [
  ["seat-covers", "Seat Covers"],
  ["car-mats", "Car Mats"],
  ["steering-covers", "Steering Covers"],
  ["car-electronics", "Car Electronics"],
  ["safety-accessories", "Safety Accessories"],
  ["emergency-kits", "Emergency Kits"],
  ["air-fresheners", "Air Fresheners"],
  ["cleaning-products", "Cleaning Products"],
] as const;

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/50">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Nigeria's intelligent car accessories shopping assistant. Tell us your car and we'll find exactly what fits — from our real, in-stock catalogue.
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Your car. Your style.</p>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Shop by vehicle</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {VEHICLE_LINKS.map(([slug, label]) => (
              <li key={slug}>
                <Link to="/$vehicleSlug" params={{ vehicleSlug: slug }} className="text-foreground/80 hover:text-primary">
                  {label} accessories
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Categories</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {CATEGORY_LINKS.map(([slug, label]) => (
              <li key={slug}>
                <Link to="/category/$slug" params={{ slug }} className="text-foreground/80 hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Smart shopping</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/assistant" className="text-foreground/80 hover:text-primary">AI shopping assistant</Link>
            </li>
            <li>
              <Link to="/budget" className="text-foreground/80 hover:text-primary">Shop within my budget</Link>
            </li>
            <li>
              <Link to="/new-car" className="text-foreground/80 hover:text-primary">I just bought a car</Link>
            </li>
            <li>
              <Link to="/vehicles" className="text-foreground/80 hover:text-primary">All vehicles</Link>
            </li>
            <li>
              <Link to="/shop" className="text-foreground/80 hover:text-primary">All products</Link>
            </li>
            <li>
              <Link to="/blog" className="text-foreground/80 hover:text-primary">Blog</Link>
            </li>
            <li>
              <Link to="/cart" className="text-foreground/80 hover:text-primary">Cart</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Company</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/about" className="text-foreground/80 hover:text-primary">About us</Link>
            </li>
            <li>
              <Link to="/contact" className="text-foreground/80 hover:text-primary">Contact us</Link>
            </li>
            <li>
              <Link to="/faq" className="text-foreground/80 hover:text-primary">FAQ</Link>
            </li>
            <li>
              <Link to="/shipping" className="text-foreground/80 hover:text-primary">Shipping & delivery</Link>
            </li>
            <li>
              <Link to="/return-policy" className="text-foreground/80 hover:text-primary">Return policy</Link>
            </li>
            <li>
              <Link to="/terms" className="text-foreground/80 hover:text-primary">Terms of service</Link>
            </li>
            <li>
              <Link to="/privacy" className="text-foreground/80 hover:text-primary">Privacy policy</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CarAccessories.ng. All rights reserved.</span>
          <span>Prices in Nigerian Naira (₦). Availability confirmed before dispatch.</span>
        </div>
      </div>
    </footer>
  );
}
