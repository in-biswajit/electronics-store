import { connectToDatabase } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import EnquiryModel from "@/models/Enquiry";
import ServiceRequestModel from "@/models/ServiceRequest";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export type DashboardStats = {
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
  totalEnquiries: number;
  newEnquiries: number;
  todaysEnquiries: number;
  totalServiceRequests: number;
  newServiceRequests: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!isDbConfigured) {
    return { ...demoStore.getDashboardStats(), ...demoStore.getServiceRequestStats() };
  }

  await connectToDatabase();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    activeProducts,
    outOfStock,
    totalEnquiries,
    newEnquiries,
    todaysEnquiries,
    totalServiceRequests,
    newServiceRequests,
  ] = await Promise.all([
    ProductModel.countDocuments({}),
    ProductModel.countDocuments({ isPublished: true }),
    ProductModel.countDocuments({ stockStatus: "out_of_stock" }),
    EnquiryModel.countDocuments({}),
    EnquiryModel.countDocuments({ status: "NEW" }),
    EnquiryModel.countDocuments({ createdAt: { $gte: startOfToday } }),
    ServiceRequestModel.countDocuments({}),
    ServiceRequestModel.countDocuments({ status: "NEW" }),
  ]);

  return {
    totalProducts,
    activeProducts,
    outOfStock,
    totalEnquiries,
    newEnquiries,
    todaysEnquiries,
    totalServiceRequests,
    newServiceRequests,
  };
}
