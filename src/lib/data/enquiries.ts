import { connectToDatabase } from "@/lib/mongodb";
import EnquiryModel from "@/models/Enquiry";
import { toEnquiryDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { EnquiryDTO } from "@/types";

export async function listEnquiries(status?: string): Promise<EnquiryDTO[]> {
  if (!isDbConfigured) return demoStore.listEnquiries(status);

  await connectToDatabase();
  const query: Record<string, unknown> = {};
  if (status && status !== "all") query.status = status;

  const enquiries = await EnquiryModel.find(query)
    .populate("product", "name slug")
    .sort({ createdAt: -1 })
    .lean();
  return enquiries.map(toEnquiryDTO);
}

export async function getEnquiryById(id: string): Promise<EnquiryDTO | null> {
  if (!isDbConfigured) return demoStore.getEnquiryById(id);

  await connectToDatabase();
  const enquiry = await EnquiryModel.findById(id).populate("product", "name slug").lean();
  return enquiry ? toEnquiryDTO(enquiry) : null;
}
