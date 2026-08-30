import type { Metadata } from "next";
import { FilterSidebar } from "@/components/filters/filter-sidebar";
import { FilterDrawer } from "@/components/filters/filter-drawer";
import { SortSelect } from "@/components/filters/sort-select";
import { ProductGrid } from "@/components/product-grid";
import { ProductPagination } from "@/components/product-pagination";
import { getProducts } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/categories";
import { getActiveBrands } from "@/lib/data/brands";
import { parseProductListParams, flattenSearchParams, type RawSearchParams } from "@/lib/parse-product-params";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse our full range of electronics — TVs, ACs, refrigerators, mobiles and more.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolvedSearchParams = await searchParams;
  const params = parseProductListParams(resolvedSearchParams);

  const [{ products, total, page, totalPages }, categories, brands] = await Promise.all([
    getProducts(params),
    getAllCategories(),
    getActiveBrands(),
  ]);

  const activeFilterCount = [
    params.categorySlug,
    params.brandSlugs?.length,
    params.availability?.length,
    params.minPrice,
    params.maxPrice,
  ].filter(Boolean).length;

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <FilterSidebar categories={categories} brands={brands} />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-foreground sm:text-2xl">
              {params.search ? `Results for "${params.search}"` : "All Products"}
            </h1>
            <p className="text-sm text-muted-foreground">{total} products found</p>
          </div>
          <div className="flex items-center gap-2">
            <FilterDrawer categories={categories} brands={brands} activeCount={activeFilterCount} />
            <SortSelect />
          </div>
        </div>

        <ProductGrid
          products={products}
          emptyMessage="Try adjusting your filters or search for something else."
        />

        <ProductPagination
          page={page}
          totalPages={totalPages}
          basePath="/products"
          searchParams={flattenSearchParams(resolvedSearchParams)}
        />
      </div>
    </div>
  );
}
