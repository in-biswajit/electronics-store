import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceCategoryModel from "@/models/ServiceCategory";
import ServiceModel from "@/models/Service";
import { toServiceCategoryDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { ServiceCategoryDTO } from "@/types";

export const getActiveServiceCategoriesWithCounts = cache(async (): Promise<ServiceCategoryDTO[]> => {
  if (!isDbConfigured) return demoStore.listActiveServiceCategoriesWithCounts();

  await connectToDatabase();
  const categories = await ServiceCategoryModel.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  const counts = await ServiceModel.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count as number]));

  return categories
    .map((c) => toServiceCategoryDTO(c, countMap.get(String(c._id)) ?? 0))
    .filter((c): c is ServiceCategoryDTO => c !== null);
});

export const getAllServiceCategoriesWithCounts = cache(async (): Promise<ServiceCategoryDTO[]> => {
  if (!isDbConfigured) {
    return demoStore
      .listAllServiceCategories()
      .map((c) => ({
        ...c,
        serviceCount: demoStore.listAllServices().filter((s) => s.category?._id === c._id).length,
      }));
  }

  await connectToDatabase();
  const categories = await ServiceCategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await ServiceModel.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count as number]));

  return categories
    .map((c) => toServiceCategoryDTO(c, countMap.get(String(c._id)) ?? 0))
    .filter((c): c is ServiceCategoryDTO => c !== null);
});

export const getAllServiceCategories = cache(async (): Promise<ServiceCategoryDTO[]> => {
  if (!isDbConfigured) return demoStore.listAllServiceCategories();

  await connectToDatabase();
  const categories = await ServiceCategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  return categories.map((c) => toServiceCategoryDTO(c)).filter((c): c is ServiceCategoryDTO => c !== null);
});

export async function getServiceCategoryBySlug(slug: string): Promise<ServiceCategoryDTO | null> {
  if (!isDbConfigured) return demoStore.getServiceCategoryBySlug(slug);

  await connectToDatabase();
  const category = await ServiceCategoryModel.findOne({ slug, isActive: true }).lean();
  return toServiceCategoryDTO(category);
}
