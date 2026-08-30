import type { ProductListParams } from "@/lib/data/products";
import type { SortOption, StockStatus } from "@/types";

export type RawSearchParams = { [key: string]: string | string[] | undefined };

const SORT_VALUES: SortOption[] = ["featured", "newest", "price_low", "price_high", "discount"];
const STOCK_VALUES: StockStatus[] = ["in_stock", "out_of_stock", "limited"];

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseProductListParams(
  searchParams: RawSearchParams,
  overrides: Partial<ProductListParams> = {}
): ProductListParams {
  const sortRaw = first(searchParams.sort);
  const sort = SORT_VALUES.includes(sortRaw as SortOption) ? (sortRaw as SortOption) : "featured";

  const availabilityRaw = first(searchParams.availability);
  const availability = availabilityRaw
    ?.split(",")
    .filter((v): v is StockStatus => STOCK_VALUES.includes(v as StockStatus));

  const brandSlugs = first(searchParams.brand)?.split(",").filter(Boolean);

  const minPrice = first(searchParams.minPrice) ? Number(first(searchParams.minPrice)) : undefined;
  const maxPrice = first(searchParams.maxPrice) ? Number(first(searchParams.maxPrice)) : undefined;
  const page = first(searchParams.page) ? Number(first(searchParams.page)) : 1;

  return {
    categorySlug: first(searchParams.category),
    brandSlugs,
    minPrice,
    maxPrice,
    availability,
    search: first(searchParams.search),
    sort,
    page,
    ...overrides,
  };
}

/** Flattens searchParams to plain strings for building pagination/filter hrefs. */
export function flattenSearchParams(searchParams: RawSearchParams): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    result[key] = first(value);
  }
  return result;
}
