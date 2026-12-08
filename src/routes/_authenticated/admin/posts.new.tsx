import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { emptyPost, PostForm } from "@/components/admin/PostForm";

export const Route = createFileRoute("/_authenticated/admin/posts/new")({ component: NewPost });

function NewPost() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return (
    <PostForm
      initial={emptyPost}
      onSaved={(r) => {
        void qc.invalidateQueries({ queryKey: ["admin-posts"] });
        void qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
        void navigate({ to: "/admin/posts/$id", params: { id: r.id } });
      }}
    />
  );
}
