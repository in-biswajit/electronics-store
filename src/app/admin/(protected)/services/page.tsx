import { ServiceTable } from "@/components/admin/service-table";
import { getAllServicesForAdmin } from "@/lib/data/services";

export const metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const services = await getAllServicesForAdmin();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Services</h1>
      <ServiceTable initialServices={services} />
    </div>
  );
}
