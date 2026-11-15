import { useState } from "react";
import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarCheck, Car, ExternalLink, FileText, Globe, LayoutDashboard, LogOut, Menu, MessageCircle, Package, Plus, Smartphone, Search, Settings, ShieldAlert, Sparkles, Star, Tags, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminStatus } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — CarAccessories.ng" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

type NavItem = { label: string; to: string; icon: typeof Package; exact?: boolean; children?: { label: string; to: string }[] };

const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ label: "Dashboard", to: "/admin", icon: LayoutDashboard, exact: true }] },
  {
    group: "Catalogue",
    items: [
      { label: "Products", to: "/admin/products", icon: Package, children: [{ label: "All products", to: "/admin/products" }, { label: "Add new", to: "/admin/products/new" }] },
      { label: "Categories", to: "/admin/categories", icon: Tags },
      { label: "AI tags", to: "/admin/tags", icon: Sparkles },
      { label: "Vehicles", to: "/admin/vehicles", icon: Car },
    ],
  },
  { group: "Sales", items: [{ label: "Orders & gift enquiries", to: "/admin/orders", icon: Package }, { label: "Reservations", to: "/admin/reservations", icon: CalendarCheck }] },
  { group: "Content", items: [{ label: "Installations", to: "/admin/installations", icon: Car }, { label: "Blog posts", to: "/admin/posts", icon: FileText, children: [{ label: "All posts", to: "/admin/posts" }, { label: "Add new", to: "/admin/posts/new" }] }] },
  { group: "Insights", items: [{ label: "Searches", to: "/admin/searches", icon: Search }, { label: "WhatsApp", to: "/admin/whatsapp", icon: MessageCircle }, { label: "Install banner", to: "/admin/install-banner", icon: Smartphone }, { label: "Missing pages", to: "/admin/not-found", icon: ShieldAlert }, { label: "Reviews", to: "/admin/reviews", icon: Star }] },
  { group: "Site", items: [{ label: "SEO", to: "/admin/seo", icon: Globe }, { label: "Settings", to: "/admin/settings", icon: Settings }] },
];

const TITLES: [string, string][] = [
  ["/admin/products/new", "Add product"],
  ["/admin/products/", "Edit product"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/tags", "AI recommendation tags"],
  ["/admin/vehicles", "Vehicles"],
  ["/admin/reservations", "Store reservations"],
  ["/admin/orders", "Orders & gift enquiries"],
  ["/admin/posts/new", "Write a post"],
  ["/admin/posts/", "Edit post"],
  ["/admin/posts", "Blog posts"],
  ["/admin/installations", "Installation gallery"],
  ["/admin/searches", "What people search for"],
  ["/admin/whatsapp", "WhatsApp enquiries"],
  ["/admin/install-banner", "Phone install banner"],
  ["/admin/not-found", "Missing pages (404s)"],
  ["/admin/reviews", "Customer reviews"],
  ["/admin/settings", "Site settings"],
  ["/admin", "Dashboard"],
];

function AdminLayout() {
  const status = useServerFn(getAdminStatus);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-status"], queryFn: () => status() });

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Checking access…</div>;
  if (error) return <div className="flex min-h-screen items-center justify-center text-sm text-destructive">{(error as Error).message}</div>;

  if (!data?.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4">
        <div className="surface-panel w-full max-w-md p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-primary" />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">No admin access</h1>
          <p className="mt-2 text-sm text-muted-foreground">{data?.email ?? "This account"} is signed in but is not a super admin. Ask the site owner to grant access.</p>
          <Button variant="ghost" className="mt-3 w-full" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>
    );
  }

  const isActive = (to: string, exact?: boolean) => (exact ? pathname === to : pathname === to || pathname.startsWith(to + "/"));
  const title = TITLES.find(([p]) => (p.endsWith("/") ? pathname.startsWith(p) && pathname !== p : pathname === p))?.[1] ?? "Admin";
  const initials = (data.name ?? data.email ?? "A").split(/[\s@]/).filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join("");

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-ink-foreground">
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
        <Link to="/admin" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Logo compact /><span className="text-sm font-extrabold tracking-tight">Admin</span>
        </Link>
        <button className="rounded-md p-1 hover:bg-white/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">{g.group}</div>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = isActive(it.to, it.exact);
                return (
                  <li key={it.to}>
                    <Link
                      to={it.to}
                      search={{}}
                      onClick={() => setOpen(false)}
                      className={cn("flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white", active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}
                    >
                      <it.icon className="size-4" /> {it.label}
                    </Link>
                    {it.children && active && (
                      <ul className="mt-0.5 space-y-0.5 pl-9">
                        {it.children.map((c) => (
                          <li key={c.to}>
                            <Link to={c.to} search={{}} onClick={() => setOpen(false)} className={cn("block rounded-md px-2 py-1.5 text-[13px] text-white/60 hover:text-white", pathname === c.to && "font-bold text-white")}>
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">
          <ExternalLink className="size-4" /> View site
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-secondary/50">
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 shadow-2xl">{sidebar}</div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <button className="rounded-md p-1.5 hover:bg-secondary lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <h1 className="truncate text-base font-extrabold tracking-tight sm:text-lg">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link to="/admin/products/new"><Plus className="size-4" /> Product</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link to="/admin/posts/new"><Plus className="size-4" /> Post</Link>
            </Button>
            <div className="ml-1 flex items-center gap-2 border-l border-border pl-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">{initials}</div>
              <div className="hidden leading-tight md:block">
                <div className="text-xs font-bold">{data.name ?? "Super admin"}</div>
                <div className="text-[11px] text-muted-foreground">{data.email}</div>
              </div>
              <Button variant="ghost" size="icon" title="Sign out" onClick={signOut}>
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
        <footer className="px-6 py-4 text-xs text-muted-foreground">CarAccessories.ng admin · Changes go live immediately.</footer>
      </div>
    </div>
  );
}
