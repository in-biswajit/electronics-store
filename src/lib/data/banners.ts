import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import BannerModel from "@/models/Banner";
import { toBannerDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { BannerDTO } from "@/types";

export const getActiveBanners = cache(async (): Promise<BannerDTO[]> => {
  if (!isDbConfigured) return demoStore.listActiveBanners();

  await connectToDatabase();
  const banners = await BannerModel.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
  return banners.map(toBannerDTO);
});

export const getAllBanners = cache(async (): Promise<BannerDTO[]> => {
  if (!isDbConfigured) return demoStore.listAllBanners();

  await connectToDatabase();
  const banners = await BannerModel.find().sort({ displayOrder: 1 }).lean();
  return banners.map(toBannerDTO);
});
