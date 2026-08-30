import { ServiceRequestTable } from "@/components/admin/service-request-table";
import { listServiceRequests } from "@/lib/data/service-requests";

export const metadata = { title: "Service Requests" };

export default async function AdminServiceRequestsPage() {
  const requests = await listServiceRequests();
  return <ServiceRequestTable initialRequests={requests} />;
}
