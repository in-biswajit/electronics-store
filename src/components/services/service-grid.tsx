import { ServiceCard } from "@/components/services/service-card";
import { EmptyState } from "@/components/empty-state";
import { Wrench } from "lucide-react";
import type { ServiceDTO } from "@/types";

export function ServiceGrid({
  services,
  emptyMessage = "No services found.",
}: {
  services: ServiceDTO[];
  emptyMessage?: string;
}) {
  if (services.length === 0) {
    return <EmptyState icon={Wrench} title="No services found" description={emptyMessage} />;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {services.map((service) => (
        <ServiceCard key={service._id} service={service} />
      ))}
    </div>
  );
}
