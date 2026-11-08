import { Link } from "@tanstack/react-router";
import { comparisonFacts } from "@/lib/shopping-comparison";
import type { Product, VehicleSelection } from "@/lib/types";
import { effectivePrice, formatNaira } from "@/lib/format";

export function ProductComparison({ products, vehicle, electronics = false }: { products: Product[]; vehicle?: VehicleSelection; electronics?: boolean }) {
  if (!products.length) return null;
  return <div className="mt-4 overflow-x-auto border-y border-border">
    <table className="w-full min-w-[640px] text-left text-xs">
      <caption className="sr-only">Catalogue product prices, compatibility and included details</caption>
      <thead className="bg-secondary"><tr>{["Product", "Listed years & fit checks", electronics ? "Catalogue details & included parts" : "Material & set contents", "Product price", "Fitting", ...(electronics ? ["Apple CarPlay", "Android Auto", "Reverse camera"] : [])].map((heading) => <th key={heading} scope="col" className="p-3 font-bold">{heading}</th>)}</tr></thead>
      <tbody className="divide-y divide-border">{products.map((product) => {
        const facts = comparisonFacts(product, vehicle);
        return <tr key={product.id} className="align-top">
          <th scope="row" className="min-w-40 p-3 font-semibold"><Link to="/product/$slug" params={{ slug: product.slug }} className="text-primary hover:underline">{product.name}</Link></th>
          <td className="min-w-36 p-3">{facts.years.length ? facts.years.join("; ") : "Confirm on WhatsApp"}{facts.notes.map((note) => <p key={note} className="mt-2 text-muted-foreground">{note}</p>)}</td>
          <td className="min-w-44 p-3"><ul className="space-y-1">{facts.details.length ? facts.details.map((detail) => <li key={detail}>{detail}</li>) : <li>Confirm on WhatsApp</li>}</ul></td>
          <td className="whitespace-nowrap p-3 font-bold">{formatNaira(effectivePrice(product))}</td>
          <td className="p-3">{facts.fittingFee != null ? facts.fittingFee === 0 ? "Included (catalogue)" : `${formatNaira(facts.fittingFee)} extra` : "Confirm on WhatsApp"}</td>
          {electronics && <>{[facts.carPlay, facts.androidAuto, facts.camera].map((fact, i) => <td key={i} className="min-w-32 p-3">{fact ?? "Confirm on WhatsApp"}</td>)}</>}
        </tr>;
      })}</tbody>
    </table>
  </div>;
}