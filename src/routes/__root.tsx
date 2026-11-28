import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import manropeLatin from "@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { jsonLd, organizationLd } from "@/lib/seo";
import { SessionProvider } from "@/lib/session";
import { SiteSettingsProvider, type SiteSettingsMap } from "@/lib/site-settings";
import { getAllVehicles } from "@/lib/catalog.functions";
import { getSiteSettings } from "@/lib/blog.functions";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileTabBar } from "@/components/site/MobileTabBar";
import { WhatsAppChatButton } from "@/components/site/WhatsAppChatButton";
import { Toaster } from "@/components/ui/sonner";
import { InstallBanner } from "@/components/site/InstallBanner";
import { PushOptIn } from "@/components/site/PushOptIn";


const NOT_FOUND_LINKS: { label: string; to: string }[] = [
  { label: "Shop all accessories", to: "/shop" },
  { label: "Seat covers", to: "/seat-covers-by-colors" },
  { label: "Find parts for my car", to: "/vehicles" },
  { label: "Ask the AI shopper", to: "/assistant" },
  { label: "Guides & advice", to: "/blog" },
];

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-12">
      <div className="max-w-lg text-center">
        <h1 className="text-7xl font-extrabold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved. Try one of these instead:
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {NOT_FOUND_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong on our end. You can try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "CarAccessories.ng" },
      { name: "google-site-verification", content: "o_M_dwA-WcFNEV6MxWllityCnt2BWoudfRQ4Qin6kyo" },
      { name: "theme-color", content: "#ff5a00" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "CarAccessories.ng" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "CarAccessories.ng" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: import.meta.env['VITE_SUPABASE_URL'] as string },
      
      { rel: "preload", as: "font", type: "font/woff2", href: manropeLatin, crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [
      // GTM's Page View trigger requires this event before the container loads.
      {
        children:
          "window.dataLayer = window.dataLayer || [];\nwindow.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});",
      },
      { src: "https://www.googletagmanager.com/gtm.js?id=GTM-NDCV8S4J", async: true },
      jsonLd(organizationLd()),
    ],
  }),
  loader: async ({ context }): Promise<{ settings: SiteSettingsMap; vehicleLinks: { slug: string; label: string }[] }> => {
    const settings = await context.queryClient
      .ensureQueryData({ queryKey: ["site-settings"], queryFn: () => getSiteSettings(), staleTime: 60_000 })
      .catch(() => ({}) as SiteSettingsMap);
    const vehicles = await context.queryClient.ensureQueryData({ queryKey: ["all-vehicles"], queryFn: () => getAllVehicles(), staleTime: 60_000 });
    const vehicleLinks = vehicles.flatMap((make) => make.models.filter((m) => m.productCount >= 3).map((m) => ({ slug: `${make.slug}-${m.slug}-accessories`, label: `${make.name} ${m.name}` })));
    return { settings: settings ?? {}, vehicleLinks };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Google Merchant Center store verification (separate token from Search Console) */}
        <meta name="google-site-verification" content="P2el1aWy2KrPj6S6FNJ0cSA5gc6tpRX3oTr581dN3Oo" />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const vehicleLinks = Route.useLoaderData()?.vehicleLinks ?? [];
  const settings = (Route.useLoaderData() as { settings: SiteSettingsMap } | undefined)?.settings ?? {};
  const router = useRouter();
  const isAdmin = useRouterState({ select: (s) => s.location.pathname.startsWith("/admin") });
  // Log every missing-page view, including product/category "not found" screens.
  const notFoundHref = useRouterState({
    select: (s) => (s.matches.some((m) => m.status === "notFound" || (m as { globalNotFound?: boolean }).globalNotFound) ? s.location.href : null),
  });
  useEffect(() => {
    if (!notFoundHref) return;
    void fetch("/api/public/not-found", {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        path: `${window.location.pathname}${window.location.search}`.slice(0, 400),
        referrer: document.referrer ? document.referrer.slice(0, 400) : undefined,
      }),
    }).catch(() => {});
  }, [notFoundHref]);

  useEffect(() => {
    // Load the auth client lazily so public pages don't pay for it on first paint.
    let unsub: (() => void) | undefined;
    let cancelled = false;
    void import("@/integrations/supabase/client").then(({ supabase }) => {
      if (cancelled) return;
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        void queryClient.invalidateQueries({ queryKey: ['recommendation-user'] });
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      });
      unsub = () => data.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider value={settings ?? {}}>
      <SessionProvider>
        {isAdmin ? (
          /* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */
          <Outlet />
        ) : (
          <div className="flex min-h-dvh flex-col pb-16 md:pb-0">
            <InstallBanner />
            <Header />
            <main className="flex-1">
              <Outlet />
            </main>
            <Footer vehicleLinks={vehicleLinks} />
            <MobileTabBar />
            <WhatsAppChatButton />
            <PushOptIn />
          </div>

        )}
        <Toaster position="bottom-center" richColors />
      </SessionProvider>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
}
