import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import BrandModel from "@/models/Brand";
import { toBrandDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { BrandDTO } from "@/types";

export const getActiveBrands = cache(async (): Promise<BrandDTO[]> => {
  if (!isDbConfigured) return demoStore.listActiveBrands();

  await connectToDatabase();
  const brands = await BrandModel.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return brands.map((b) => toBrandDTO(b)).filter((b): b is BrandDTO => b !== null);
});

export const getAllBrands = cache(async (): Promise<BrandDTO[]> => {
  if (!isDbConfigured) return demoStore.listAllBrands();

  await connectToDatabase();
  const brands = await BrandModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  return brands.map((b) => toBrandDTO(b)).filter((b): b is BrandDTO => b !== null);
});
