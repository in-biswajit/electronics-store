import Image from "next/image";
import Link from "next/link";
import { Clock, Wrench } from "lucide-react";
import { RequestServiceButton } from "@/components/services/request-service-button";
import { formatServicePricing } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ServiceDTO } from "@/types";

export function ServiceCard({ service, className }: { service: ServiceDTO; className?: string }) {
  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <Link href={`/service/${service.slug}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-muted">
        {service.image?.url ? (
          <Image
            src={service.image.url}
            alt={service.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <Wrench className="size-8" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link href={`/service/${service.slug}`} className="flex flex-col gap-0.5">
          {service.category && (
            <span className="text-xs font-medium text-muted-foreground">{service.category.name}</span>
          )}
          <h3 className="line-clamp-2 text-sm font-semibold text-foreground sm:text-base">{service.name}</h3>
        </Link>

        {service.shortDescription && (
          <p className="line-clamp-2 text-xs text-muted-foreground">{service.shortDescription}</p>
        )}

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-primary">
            {formatServicePricing(service.pricingType, service.startingPrice)}
          </span>
          {service.estimatedDuration && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3" /> {service.estimatedDuration}
            </span>
          )}
        </div>

        <RequestServiceButton
          service={{ id: service._id, name: service.name, categoryName: service.category?.name }}
          size="sm"
          className="mt-1.5 w-full"
        />
      </div>
    </div>
  );
}
