import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import CategoryModel from "@/models/Category";
import ProductModel from "@/models/Product";
import { toCategoryDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { CategoryDTO } from "@/types";

export const getActiveCategoriesWithCounts = cache(async (): Promise<CategoryDTO[]> => {
  if (!isDbConfigured) return demoStore.listActiveCategoriesWithCounts();

  await connectToDatabase();
  const categories = await CategoryModel.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  const counts = await ProductModel.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count as number]));

  return categories
    .map((c) => toCategoryDTO(c, countMap.get(String(c._id)) ?? 0))
    .filter((c): c is CategoryDTO => c !== null);
});

export const getAllCategories = cache(async (): Promise<CategoryDTO[]> => {
  if (!isDbConfigured) return demoStore.listAllCategories();

  await connectToDatabase();
  const categories = await CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  return categories.map((c) => toCategoryDTO(c)).filter((c): c is CategoryDTO => c !== null);
});

export async function getAllCategoriesWithCounts(): Promise<CategoryDTO[]> {
  if (!isDbConfigured) return demoStore.listAllCategories().map((c) => ({
    ...c,
    productCount: demoStore.listAllProductsForAdmin().filter((p) => p.category?._id === c._id).length,
  }));

  await connectToDatabase();
  const categories = await CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();

  const counts = await ProductModel.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count as number]));

  return categories
    .map((c) => toCategoryDTO(c, countMap.get(String(c._id)) ?? 0))
    .filter((c): c is CategoryDTO => c !== null);
}

export async function getCategoryBySlug(slug: string): Promise<CategoryDTO | null> {
  if (!isDbConfigured) return demoStore.getCategoryBySlug(slug);

  await connectToDatabase();
  const category = await CategoryModel.findOne({ slug, isActive: true }).lean();
  return toCategoryDTO(category);
}
