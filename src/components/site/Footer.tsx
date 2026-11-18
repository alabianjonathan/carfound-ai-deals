import { Link } from "@tanstack/react-router";
import { Instagram, Facebook } from "lucide-react";
import { Logo } from "./Logo";

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/caraccessories_ng/", label: "Instagram", icon: Instagram },
  { href: "https://www.facebook.com/car.accessories.nig", label: "Facebook", icon: Facebook },
  {
    href: "https://www.tiktok.com/@caraccessoriesng1",
    label: "TikTok",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
  {
    href: "https://x.com/caraccessory_ng",
    label: "X",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
] as const;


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

const GUIDE_LINKS = [
  ["tinted-glass-permit-nigeria-guide", "Tinted glass permit guide"],
  ["car-seat-cover-price-nigeria", "Car seat cover prices"],
  ["car-key-cover-price-nigeria", "Car key cover prices"],
] as const;

const CATEGORY_LINKS = [
  ["seat-covers", "Seat Covers"],
  ["car-floor-mats", "Car Mats"],
  ["steering-covers", "Steering Covers"],
  ["car-electronics", "Car Electronics"],
  ["safety-accessories", "Safety Accessories"],
  ["emergency-kits", "Emergency Kits"],
  ["air-fresheners", "Air Fresheners"],
  ["cleaning-products", "Cleaning Products"],
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Discover car accessories with vehicle-specific guidance, real catalogue prices and shopping assistance from Carfanzy Accessories.
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Your car. Your style.</p>
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Follow us</p>
            <div className="mt-2.5 flex items-center gap-3">
              {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Shop by vehicle</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {VEHICLE_LINKS.map(([slug, label]) => (
              <li key={slug}>
                <Link to="/$slug" params={{ slug: slug }} className="text-foreground/80 hover:text-primary">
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
                <Link to="/$slug" params={{ slug }} className="text-foreground/80 hover:text-primary">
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
              <Link to="/seat-covers-by-colors" className="text-foreground/80 hover:text-primary">Seat covers by colour</Link>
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
              <Link to="/installations" className="text-foreground/80 hover:text-primary">Installation services</Link>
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
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Buying guides</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {GUIDE_LINKS.map(([slug, label]) => (
              <li key={slug}>
                <Link to="/blog/$slug" params={{ slug }} className="text-foreground/80 hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/seat-covers-by-colors" className="text-foreground/80 hover:text-primary">
                Seat covers by colour
              </Link>
            </li>
            <li>
              <Link to="/delivery" className="text-foreground/80 hover:text-primary">
                Delivery locations
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t-2 border-primary bg-background">
        <div className="container-page flex flex-col items-center py-8 text-center">
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm font-semibold tracking-tight text-foreground">© {new Date().getFullYear()} CarAccessories.ng</p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">All rights reserved</p>
          </div>

          <div className="mt-4 h-1.5 w-1.5 rounded-full bg-primary/10" aria-hidden="true" />

          <div className="mt-4 space-y-3">
            <p className="px-2 text-[13px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">CarAccessories.ng</span> is a brand of <span className="font-semibold text-foreground">Carfanzy Accessories</span>.
            </p>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-2 text-[10px] font-bold uppercase tracking-tighter text-primary">Location</span>
              </div>
            </div>

            <address className="mx-auto max-w-[280px] text-[12px] leading-relaxed text-muted-foreground not-italic">
              Visit us at 98 Awolowo Way, Ikeja <span className="hidden sm:inline"><br /></span>
              <span className="text-[11px] text-muted-foreground/80">(Opposite MAN House, Adjacent SLOT HQ), Lagos, Nigeria.</span>
            </address>
            <p className="text-xs text-muted-foreground">Mon–Sat, 9am–6:30pm WAT · Sunday closed</p>
            <a href="https://wa.me/2348167386753" className="inline-block text-sm font-semibold text-primary">Call or WhatsApp: 0816 738 6753</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
