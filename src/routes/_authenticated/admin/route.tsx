import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LayoutDashboard, LogOut, Package, Plus, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminStatus } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — CarAccessories.ng" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const status = useServerFn(getAdminStatus);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-status"], queryFn: () => status() });

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  if (isLoading) return <div className="container mx-auto px-4 py-20 text-center text-sm text-muted-foreground">Checking access…</div>;
  if (error) return <div className="container mx-auto px-4 py-20 text-center text-sm text-destructive">{(error as Error).message}</div>;

  if (!data?.isAdmin) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <div className="surface-panel p-8">
          <ShieldAlert className="mx-auto size-10 text-primary" />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">No admin access</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {data?.email ?? "This account"} is signed in but is not a super admin. Ask the site owner to grant access.
          </p>
          <Button variant="ghost" className="mt-3 w-full" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>
    );
  }

  const nav = "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-foreground/80 hover:bg-secondary [&.active]:bg-ink [&.active]:text-ink-foreground";
  return (
    <div className="container mx-auto px-4 py-6 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Super admin</div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Manage CarAccessories.ng</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">{data.name ? `${data.name} · ${data.email}` : data.email}</span>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        <aside className="flex gap-1 overflow-x-auto lg:flex-col">
          <Link to="/admin" activeOptions={{ exact: true }} className={nav}>
            <LayoutDashboard className="size-4" /> Overview
          </Link>
          <Link to="/admin/products" search={{}} className={nav}>
            <Package className="size-4" /> Products
          </Link>
          <Link to="/admin/products/new" className={nav}>
            <Plus className="size-4" /> Add product
          </Link>
        </aside>
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
