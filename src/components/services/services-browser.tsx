"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ServiceGrid } from "@/components/services/service-grid";
import { cn } from "@/lib/utils";
import type { ServiceCategoryDTO, ServiceDTO } from "@/types";

export function ServicesBrowser({
  services,
  categories,
  initialCategory,
  initialSearch,
}: {
  services: ServiceDTO[];
  categories: ServiceCategoryDTO[];
  initialCategory?: string;
  initialSearch?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(initialCategory ?? null);
  const [search, setSearch] = useState(initialSearch ?? "");

  const filtered = useMemo(() => {
    let results = services;
    if (activeCategory) {
      results = results.filter((s) => s.category?.slug === activeCategory);
    }
    const term = search.trim().toLowerCase();
    if (term) {
      results = results.filter(
        (s) => s.name.toLowerCase().includes(term) || s.shortDescription.toLowerCase().includes(term)
      );
    }
    return results;
  }, [services, activeCategory, search]);

  return (
    <div className="flex flex-col gap-5">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search services..."
          className="h-11 rounded-full pl-9"
        />
      </div>

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <Button
          size="sm"
          variant={activeCategory === null ? "default" : "outline"}
          className="shrink-0 rounded-full"
          onClick={() => setActiveCategory(null)}
        >
          All Services
        </Button>
        {categories.map((category) => (
          <Button
            key={category._id}
            size="sm"
            variant={activeCategory === category.slug ? "default" : "outline"}
            className={cn("shrink-0 rounded-full")}
            onClick={() => setActiveCategory(category.slug)}
          >
            {category.name}
          </Button>
        ))}
      </div>

      <ServiceGrid services={filtered} emptyMessage="Try a different category or search term." />
    </div>
  );
}
