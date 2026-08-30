import Image from "next/image";
import type { BrandDTO } from "@/types";

export function BrandRow({ brands }: { brands: BrandDTO[] }) {
  if (brands.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
      {brands.map((brand) => (
        <div
          key={brand._id}
          className="flex h-16 w-28 items-center justify-center rounded-xl border border-border bg-card px-3 sm:h-20 sm:w-36"
        >
          {brand.logo?.url ? (
            <Image
              src={brand.logo.url}
              alt={brand.name}
              width={120}
              height={60}
              className="h-auto max-h-10 w-auto max-w-full object-contain grayscale transition-all hover:grayscale-0 sm:max-h-12"
            />
          ) : (
            <span className="text-sm font-semibold text-muted-foreground">{brand.name}</span>
          )}
        </div>
      ))}
    </div>
  );
}
