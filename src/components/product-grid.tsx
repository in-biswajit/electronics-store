import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import type { ProductDTO } from "@/types";
import { PackageSearch } from "lucide-react";

export function ProductGrid({
  products,
  emptyMessage = "No products found.",
}: {
  products: ProductDTO[];
  emptyMessage?: string;
}) {
  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No products found"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
