import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deletePost, listAdminPosts } from "@/lib/admin-cms.functions";
import { StatusPill, Table, td, th } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";

const searchSchema = z.object({ q: z.string().optional(), status: z.enum(["all", "draft", "published"]).optional() });

export const Route = createFileRoute("/_authenticated/admin/posts/")({
  validateSearch: (s) => searchSchema.parse(s),
  component: PostsAdmin,
});

function PostsAdmin() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const list = useServerFn(listAdminPosts);
  const del = useServerFn(deletePost);
  const [q, setQ] = useState(search.q ?? "");
  const params = { q: search.q, status: search.status ?? "all" } as const;
  const { data, isLoading } = useQuery({ queryKey: ["admin-posts", params], queryFn: () => list({ data: params }) });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Post deleted");
      void qc.invalidateQueries({ queryKey: ["admin-posts"] });
      void qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex gap-1 text-sm">
          {(["all", "published", "draft"] as const).map((s) => (
            <button key={s} onClick={() => void navigate({ search: (prev) => ({ ...prev, status: s }) })} className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${(search.status ?? "all") === s ? "bg-ink text-ink-foreground" : "hover:bg-secondary"}`}>{s}</button>
          ))}
        </div>
        <form
          className="flex h-10 flex-1 items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:border-primary"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: (prev) => ({ ...prev, q: q.trim() || undefined }) });
          }}
        >
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts…" className="h-full flex-1 bg-transparent text-sm outline-none" />
        </form>
        <Button asChild className="h-10 font-bold">
          <Link to="/admin/posts/new"><Plus className="size-4" /> Add new</Link>
        </Button>
      </div>
      <Table head={<><th className={th}>Title</th><th className={th}>Author</th><th className={th}>Status</th><th className={th}>Date</th><th className={th}></th></>}>
        {data?.map((p) => (
          <tr key={p.id} className="hover:bg-secondary/40">
            <td className={td}>
              <Link to="/admin/posts/$id" params={{ id: p.id }} className="font-semibold hover:text-primary">{p.title}</Link>
              <div className="text-xs text-muted-foreground">/blog/{p.slug}</div>
            </td>
            <td className={`${td} text-muted-foreground`}>{p.author_name ?? "—"}</td>
            <td className={td}><StatusPill status={p.status} /></td>
            <td className={`${td} whitespace-nowrap text-muted-foreground`}>{new Date(p.published_at ?? p.updated_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</td>
            <td className={`${td} whitespace-nowrap text-right`}>
              {p.status === "published" && (
                <Button asChild variant="ghost" size="icon" title="View">
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="size-4" /></a>
                </Button>
              )}
              <Button asChild variant="ghost" size="icon" title="Edit"><Link to="/admin/posts/$id" params={{ id: p.id }}><Pencil className="size-4" /></Link></Button>
              <Button variant="ghost" size="icon" title="Delete" className="text-destructive" onClick={() => confirm(`Delete "${p.title}"?`) && delMut.mutate(p.id)}><Trash2 className="size-4" /></Button>
            </td>
          </tr>
        ))}
        {isLoading && <tr><td className={`${td} text-center text-muted-foreground`} colSpan={5}>Loading…</td></tr>}
        {!isLoading && !data?.length && <tr><td className={`${td} py-10 text-center text-muted-foreground`} colSpan={5}>No posts yet.</td></tr>}
      </Table>
    </div>
  );
}
