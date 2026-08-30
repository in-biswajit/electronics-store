import { notFound } from "next/navigation";
import { ServiceRequestDetails } from "@/components/admin/service-request-details";
import { getServiceRequestById } from "@/lib/data/service-requests";

export const metadata = { title: "Service Request Details" };

export default async function AdminServiceRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = await getServiceRequestById(id);
  if (!request) notFound();

  return <ServiceRequestDetails initialRequest={request} />;
}
