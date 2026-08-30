import { connectToDatabase } from "@/lib/mongodb";
import ServiceRequestModel from "@/models/ServiceRequest";
import { toServiceRequestDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { ServiceRequestDTO } from "@/types";

export async function listServiceRequests(status?: string): Promise<ServiceRequestDTO[]> {
  if (!isDbConfigured) return demoStore.listServiceRequests(status);

  await connectToDatabase();
  const query: Record<string, unknown> = {};
  if (status && status !== "all") query.status = status;

  const requests = await ServiceRequestModel.find(query)
    .populate("service", "name slug")
    .populate("serviceCategory", "name")
    .sort({ createdAt: -1 })
    .lean();
  return requests.map(toServiceRequestDTO);
}

export async function getServiceRequestById(id: string): Promise<ServiceRequestDTO | null> {
  if (!isDbConfigured) return demoStore.getServiceRequestById(id);

  await connectToDatabase();
  const request = await ServiceRequestModel.findById(id)
    .populate("service", "name slug")
    .populate("serviceCategory", "name")
    .lean();
  return request ? toServiceRequestDTO(request) : null;
}

export async function getServiceRequestStats() {
  if (!isDbConfigured) return demoStore.getServiceRequestStats();

  await connectToDatabase();
  const [totalServiceRequests, newServiceRequests] = await Promise.all([
    ServiceRequestModel.countDocuments({}),
    ServiceRequestModel.countDocuments({ status: "NEW" }),
  ]);
  return { totalServiceRequests, newServiceRequests };
}
