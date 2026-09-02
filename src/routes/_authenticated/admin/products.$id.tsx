import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink } from "lucide-react";
import { getAdminProduct } from "@/lib/admin.functions";
import { ProductForm } from "@/components/admin/ProductForm";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({
  component: EditProduct,
});

function EditProduct() {
  const { id } = Route.useParams();
  const fn = useServerFn(getAdminProduct);
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-product", id], queryFn: () => fn({ data: { id } }) });
  if (isLoading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading product…</div>;
  if (error || !data) return <div className="py-10 text-center text-sm text-destructive">{(error as Error | undefined)?.message ?? "Not found"}</div>;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold tracking-tight">Edit product</h2>
        {data.slug && (
          <Link to="/product/$slug" params={{ slug: data.slug }} target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            View on site <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      <ProductForm
        key={data.id}
        initial={data}
        onSaved={() => {
          void qc.invalidateQueries({ queryKey: ["admin-product", id] });
          void qc.invalidateQueries({ queryKey: ["admin-products"] });
        }}
      />
    </div>
  );
}
