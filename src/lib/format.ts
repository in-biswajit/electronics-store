export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateDiscountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || price < 0 || mrp < price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export const STOCK_STATUS_LABELS: Record<string, string> = {
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
  limited: "Limited Stock",
};

export function formatServicePricing(pricingType: string, startingPrice: number): string {
  switch (pricingType) {
    case "starting_from":
      return `Starting from ${formatPrice(startingPrice)}`;
    case "contact_for_price":
      return "Contact for Price";
    case "get_quote":
    default:
      return "Get Service Quote";
  }
}
