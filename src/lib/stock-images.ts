/**
 * Real (free-license) Unsplash stock photos used as sample imagery for products, categories,
 * services and banners so the demo store looks realistic out of the box. Swap these out for
 * your own product photography whenever you're ready — every image in the seed/demo data
 * flows through this one map.
 */
const IMAGE_IDS = {
  tv: "1560169897-fc0cdbdfa4d5",
  ac: "1568634697393-0165d25e7acb",
  cctv: "1563920443079-783e5c786b83",
  refrigerator: "1630699033446-74038a4c9abc",
  washingMachine: "1626806787461-102c1bfaaea1",
  laptop: "1540397106260-e24a507a08ea",
  mobile: "1722058130459-c3efb68d6653",
  microwave: "1630699144310-980c8ed310e3",
  electrical: "1555963966-b7ae5404b6ed",
  gadgets: "1756705533779-105bf34e0722",
} as const;

export type StockImageKey = keyof typeof IMAGE_IDS;

export function stockImage(key: StockImageKey, width = 900, height = 900): string {
  return `https://images.unsplash.com/photo-${IMAGE_IDS[key]}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;
}

/** Maps a seed category/service-category name to its representative stock photo. */
export const CATEGORY_IMAGE_KEY: Record<string, StockImageKey> = {
  TV: "tv",
  AC: "ac",
  CCTV: "cctv",
  Refrigerator: "refrigerator",
  "Washing Machine": "washingMachine",
  "Laptop & Computer": "laptop",
  "Mobile & Accessories": "mobile",
  "Home Appliances": "microwave",
  "Electrical Items": "electrical",
  "Other Electronics": "gadgets",
};
