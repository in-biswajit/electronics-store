"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { FilterPanel } from "@/components/filters/filter-panel";
import type { BrandDTO, CategoryDTO } from "@/types";

export function FilterDrawer({
  categories,
  brands,
  basePath,
  activeCount,
}: {
  categories?: CategoryDTO[];
  brands: BrandDTO[];
  basePath?: string;
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        render={<Button variant="outline" size="sm" className="relative lg:hidden" />}
      >
        <SlidersHorizontal className="size-4" />
        Filters
        {activeCount > 0 && (
          <span className="ml-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {activeCount}
          </span>
        )}
      </DrawerTrigger>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-6">
          <FilterPanel
            categories={categories}
            brands={brands}
            basePath={basePath}
            onApplied={() => setOpen(false)}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
