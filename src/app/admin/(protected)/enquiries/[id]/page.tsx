import { notFound } from "next/navigation";
import { EnquiryDetails } from "@/components/admin/enquiry-details";
import { getEnquiryById } from "@/lib/data/enquiries";

export const metadata = { title: "Enquiry Details" };

export default async function AdminEnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const enquiry = await getEnquiryById(id);
  if (!enquiry) notFound();

  return <EnquiryDetails initialEnquiry={enquiry} />;
}
