import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminPost } from "@/lib/admin-cms.functions";
import { PostForm } from "@/components/admin/PostForm";

export const Route = createFileRoute("/_authenticated/admin/posts/$id")({ component: EditPost });

function EditPost() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const fn = useServerFn(getAdminPost);
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-post", id], queryFn: () => fn({ data: { id } }) });
  if (isLoading) return <div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>;
  if (error || !data) return <div className="py-20 text-center text-sm text-destructive">{(error as Error | undefined)?.message ?? "Post not found"}</div>;
  return (
    <PostForm
      key={id}
      initial={data}
      onSaved={() => {
        void qc.invalidateQueries({ queryKey: ["admin-posts"] });
        void qc.invalidateQueries({ queryKey: ["admin-post", id] });
        void qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
      }}
    />
  );
}
