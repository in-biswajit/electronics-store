import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilterSidebar } from "@/components/filters/filter-sidebar";
import { FilterDrawer } from "@/components/filters/filter-drawer";
import { SortSelect } from "@/components/filters/sort-select";
import { ProductGrid } from "@/components/product-grid";
import { ProductPagination } from "@/components/product-pagination";
import { getProducts } from "@/lib/data/products";
import { getCategoryBySlug } from "@/lib/data/categories";
import { getActiveBrands } from "@/lib/data/brands";
import { parseProductListParams, flattenSearchParams, type RawSearchParams } from "@/lib/parse-product-params";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `Shop the best ${category.name} at great prices. Genuine products with warranty and expert support.`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const resolvedSearchParams = await searchParams;
  const listParams = parseProductListParams(resolvedSearchParams, { categorySlug: slug });

  const [{ products, total, page, totalPages }, brands] = await Promise.all([
    getProducts(listParams),
    getActiveBrands(),
  ]);

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <FilterSidebar brands={brands} basePath={`/category/${slug}`} />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-foreground sm:text-2xl">{category.name}</h1>
            <p className="text-sm text-muted-foreground">{total} products found</p>
          </div>
          <div className="flex items-center gap-2">
            <FilterDrawer
              brands={brands}
              basePath={`/category/${slug}`}
              activeCount={[listParams.brandSlugs?.length, listParams.availability?.length, listParams.minPrice, listParams.maxPrice].filter(Boolean).length}
            />
            <SortSelect basePath={`/category/${slug}`} />
          </div>
        </div>

        <ProductGrid
          products={products}
          emptyMessage="No products available in this category right now."
        />

        <ProductPagination
          page={page}
          totalPages={totalPages}
          basePath={`/category/${slug}`}
          searchParams={flattenSearchParams(resolvedSearchParams)}
        />
      </div>
    </div>
  );
}
