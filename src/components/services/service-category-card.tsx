import Link from "next/link";
import Image from "next/image";
import { Wrench } from "lucide-react";
import type { ServiceCategoryDTO } from "@/types";

export function ServiceCategoryCard({ category }: { category: ServiceCategoryDTO }) {
  return (
    <Link
      href={`/services?category=${category.slug}`}
      className="group flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/40 hover:bg-accent/50 w-24 sm:w-28"
    >
      <div className="relative flex size-12 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-105 sm:size-14">
        {category.image?.url ? (
          <Image src={category.image.url} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <Wrench className="size-6 sm:size-7" />
        )}
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-medium text-foreground sm:text-sm">{category.name}</span>
        {typeof category.serviceCount === "number" && (
          <span className="text-[11px] text-muted-foreground">{category.serviceCount} services</span>
        )}
      </div>
    </Link>
  );
}
