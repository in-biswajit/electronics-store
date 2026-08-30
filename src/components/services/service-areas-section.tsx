import { MapPin } from "lucide-react";
import type { ServiceAreaDTO } from "@/types";

export function ServiceAreasSection({ areas }: { areas: ServiceAreaDTO[] }) {
  if (areas.length === 0) return null;

  const cities = Array.from(new Set(areas.map((a) => a.city)));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {cities.map((city) => (
          <span
            key={city}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground"
          >
            <MapPin className="size-3.5 text-primary" /> {city}
          </span>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {areas.map((a) => a.area).join(", ")}
      </p>
    </div>
  );
}
