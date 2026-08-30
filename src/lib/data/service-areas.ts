import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceAreaModel from "@/models/ServiceArea";
import { toServiceAreaDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { ServiceAreaDTO } from "@/types";

export const getActiveServiceAreas = cache(async (): Promise<ServiceAreaDTO[]> => {
  if (!isDbConfigured) return demoStore.listActiveServiceAreas();

  await connectToDatabase();
  const areas = await ServiceAreaModel.find({ isActive: true }).sort({ city: 1, area: 1 }).lean();
  return areas.map(toServiceAreaDTO);
});

export const getAllServiceAreas = cache(async (): Promise<ServiceAreaDTO[]> => {
  if (!isDbConfigured) return demoStore.listAllServiceAreas();

  await connectToDatabase();
  const areas = await ServiceAreaModel.find().sort({ city: 1, area: 1 }).lean();
  return areas.map(toServiceAreaDTO);
});
