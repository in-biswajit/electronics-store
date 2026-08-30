import type { MetadataRoute } from "next";
import { getAllCategories } from "@/lib/data/categories";
import { getProducts } from "@/lib/data/products";
import { getActiveServiceCategoriesWithCounts } from "@/lib/data/service-categories";
import { getActiveServices } from "@/lib/data/services";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, { products }, serviceCategories, services] = await Promise.all([
    getAllCategories(),
    getProducts({ limit: 1000 }),
    getActiveServiceCategoriesWithCounts(),
    getActiveServices(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/services`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/wishlist`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((c) => c.isActive)
    .map((c) => ({ url: `${siteUrl}/category/${c.slug}`, changeFrequency: "weekly", priority: 0.7 }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${siteUrl}/product/${p.slug}`,
    lastModified: p.createdAt || undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const serviceCategoryRoutes: MetadataRoute.Sitemap = serviceCategories.map((c) => ({
    url: `${siteUrl}/services?category=${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${siteUrl}/service/${s.slug}`,
    lastModified: s.createdAt || undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...serviceCategoryRoutes, ...serviceRoutes];
}
