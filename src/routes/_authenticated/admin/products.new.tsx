import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { emptyProduct, ProductForm } from "@/components/admin/ProductForm";

export const Route = createFileRoute("/_authenticated/admin/products/new")({
  component: NewProduct,
});

function NewProduct() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return (
    <div>
      <h2 className="mb-4 text-xl font-extrabold tracking-tight">Add product</h2>
      <ProductForm
        initial={emptyProduct}
        onSaved={(r) => {
          void qc.invalidateQueries({ queryKey: ["admin-products"] });
          void qc.invalidateQueries({ queryKey: ["admin-overview"] });
          void navigate({ to: "/admin/products/$id", params: { id: r.id } });
        }}
      />
    </div>
  );
}
