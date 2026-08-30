import { FilterPanel } from "@/components/filters/filter-panel";
import type { BrandDTO, CategoryDTO } from "@/types";

export function FilterSidebar({
  categories,
  brands,
  basePath,
}: {
  categories?: CategoryDTO[];
  brands: BrandDTO[];
  basePath?: string;
}) {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-24 rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 text-base font-bold text-foreground">Filters</h2>
        <FilterPanel categories={categories} brands={brands} basePath={basePath} />
      </div>
    </aside>
  );
}
