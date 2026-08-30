import { ServiceAreaManager } from "@/components/admin/service-area-manager";
import { getAllServiceAreas } from "@/lib/data/service-areas";

export const metadata = { title: "Service Areas" };

export default async function AdminServiceAreasPage() {
  const areas = await getAllServiceAreas();
  return <ServiceAreaManager initialAreas={areas} />;
}
