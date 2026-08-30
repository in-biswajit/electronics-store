"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { BrandDTO, CategoryDTO } from "@/types";

const MAX_PRICE = 150000;

const AVAILABILITY_OPTIONS = [
  { value: "in_stock", label: "In Stock" },
  { value: "limited", label: "Limited Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
];

type FilterPanelProps = {
  categories?: CategoryDTO[];
  brands: BrandDTO[];
  basePath?: string;
  onApplied?: () => void;
};

export function FilterPanel({ categories, brands, basePath = "/products", onApplied }: FilterPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeBrands = useMemo(
    () => (searchParams.get("brand")?.split(",").filter(Boolean) ?? []),
    [searchParams]
  );
  const activeAvailability = useMemo(
    () => (searchParams.get("availability")?.split(",").filter(Boolean) ?? []),
    [searchParams]
  );
  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(searchParams.get("minPrice")) || 0,
    Number(searchParams.get("maxPrice")) || MAX_PRICE,
  ]);

  function updateParams(mutator: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);
    params.delete("page");
    router.push(`${basePath}?${params.toString()}`);
    onApplied?.();
  }

  function toggleCategory(slug: string) {
    updateParams((params) => {
      if (activeCategory === slug) params.delete("category");
      else params.set("category", slug);
    });
  }

  function toggleListParam(key: "brand" | "availability", value: string, current: string[]) {
    updateParams((params) => {
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      if (next.length > 0) params.set(key, next.join(","));
      else params.delete(key);
    });
  }

  function commitPriceRange(range: [number, number]) {
    updateParams((params) => {
      if (range[0] > 0) params.set("minPrice", String(range[0]));
      else params.delete("minPrice");
      if (range[1] < MAX_PRICE) params.set("maxPrice", String(range[1]));
      else params.delete("maxPrice");
    });
  }

  function clearAll() {
    router.push(basePath);
    setPriceRange([0, MAX_PRICE]);
    onApplied?.();
  }

  const hasActiveFilters =
    activeCategory || activeBrands.length > 0 || activeAvailability.length > 0 || priceRange[0] > 0 || priceRange[1] < MAX_PRICE;

  return (
    <div className="flex flex-col gap-6">
      {categories && categories.length > 0 && (
        <FilterGroup title="Category">
          <div className="flex flex-col gap-2.5">
            {categories.map((category) => (
              <label key={category._id} className="flex items-center gap-2.5 text-sm">
                <Checkbox
                  checked={activeCategory === category.slug}
                  onCheckedChange={() => toggleCategory(category.slug)}
                />
                {category.name}
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      {brands.length > 0 && (
        <FilterGroup title="Brand">
          <div className="flex flex-col gap-2.5">
            {brands.map((brand) => (
              <label key={brand._id} className="flex items-center gap-2.5 text-sm">
                <Checkbox
                  checked={activeBrands.includes(brand.slug)}
                  onCheckedChange={() => toggleListParam("brand", brand.slug, activeBrands)}
                />
                {brand.name}
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Price Range">
        <div className="flex flex-col gap-4 px-1">
          <Slider
            value={priceRange}
            min={0}
            max={MAX_PRICE}
            step={1000}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            onValueCommitted={(value) => commitPriceRange(value as [number, number])}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}{priceRange[1] >= MAX_PRICE ? "+" : ""}</span>
          </div>
        </div>
      </FilterGroup>

      <FilterGroup title="Availability">
        <div className="flex flex-col gap-2.5">
          {AVAILABILITY_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-2.5 text-sm">
              <Checkbox
                checked={activeAvailability.includes(option.value)}
                onCheckedChange={() =>
                  toggleListParam("availability", option.value, activeAvailability)
                }
              />
              {option.label}
            </label>
          ))}
        </div>
      </FilterGroup>

      {hasActiveFilters && (
        <Button variant="outline" onClick={clearAll} className="w-full">
          Clear All Filters
        </Button>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {children}
    </div>
  );
}
