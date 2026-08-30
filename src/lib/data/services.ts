import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceModel from "@/models/Service";
import ServiceCategoryModel from "@/models/ServiceCategory";
import { toServiceDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { ServiceDTO } from "@/types";

export async function getActiveServices(categorySlug?: string): Promise<ServiceDTO[]> {
  if (!isDbConfigured) return demoStore.listActiveServices(categorySlug);

  await connectToDatabase();
  const query: Record<string, unknown> = { isActive: true };
  if (categorySlug) {
    const category = await ServiceCategoryModel.findOne({ slug: categorySlug }).lean();
    if (!category) return [];
    query.category = category._id;
  }
  const services = await ServiceModel.find(query)
    .populate("category")
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return services.map(toServiceDTO);
}

export const getFeaturedServices = cache(async (limit = 8): Promise<ServiceDTO[]> => {
  if (!isDbConfigured) return demoStore.getFeaturedServices(limit);

  await connectToDatabase();
  const services = await ServiceModel.find({ isActive: true, isFeatured: true })
    .populate("category")
    .sort({ displayOrder: 1 })
    .limit(limit)
    .lean();
  return services.map(toServiceDTO);
});

export async function getServiceBySlug(slug: string): Promise<ServiceDTO | null> {
  if (!isDbConfigured) return demoStore.getServiceBySlug(slug);

  await connectToDatabase();
  const service = await ServiceModel.findOne({ slug, isActive: true }).populate("category").lean();
  return service ? toServiceDTO(service) : null;
}

export async function getServiceById(id: string): Promise<ServiceDTO | null> {
  if (!isDbConfigured) return demoStore.getServiceById(id);

  await connectToDatabase();
  const service = await ServiceModel.findById(id).populate("category").lean();
  return service ? toServiceDTO(service) : null;
}

export async function getAllServicesForAdmin(): Promise<ServiceDTO[]> {
  if (!isDbConfigured) return demoStore.listAllServices();

  await connectToDatabase();
  const services = await ServiceModel.find({})
    .populate("category")
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return services.map(toServiceDTO);
}

export async function getRelatedServices(service: ServiceDTO, limit = 4): Promise<ServiceDTO[]> {
  if (!service.category) return [];
  if (!isDbConfigured) return demoStore.getRelatedServicesByCategorySlug(service.category.slug, service._id, limit);

  await connectToDatabase();
  const services = await ServiceModel.find({
    isActive: true,
    category: service.category._id,
    _id: { $ne: service._id },
  })
    .populate("category")
    .limit(limit)
    .lean();
  return services.map(toServiceDTO);
}
