import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceGrid } from "@/components/services/service-grid";
import type { ServiceDTO } from "@/types";

export function HomeServiceSection({ services }: { services: ServiceDTO[] }) {
  if (services.length === 0) return null;

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-accent/40 p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground sm:text-2xl">Need a Repair or Service?</h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Professional repair, installation and maintenance for your electronics and home appliances.
          </p>
        </div>
        <Button render={<Link href="/services" />} variant="link" className="gap-1 text-primary">
          View All Services <ArrowRight className="size-4" />
        </Button>
      </div>
      <ServiceGrid services={services} />
    </section>
  );
}
