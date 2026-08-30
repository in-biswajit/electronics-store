import { EnquiryTable } from "@/components/admin/enquiry-table";
import { listEnquiries } from "@/lib/data/enquiries";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiriesPage() {
  const enquiries = await listEnquiries();
  return <EnquiryTable initialEnquiries={enquiries} />;
}
