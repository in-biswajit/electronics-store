import Link from "next/link";
import { CategoryIcon } from "@/lib/category-icons";
import type { CategoryDTO } from "@/types";

export function CategoryCard({ category }: { category: CategoryDTO }) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className="group flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/40 hover:bg-accent/50 w-24 sm:w-28"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-105 sm:size-14">
        <CategoryIcon name={category.icon} className="size-6 sm:size-7" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-medium text-foreground sm:text-sm">{category.name}</span>
        {typeof category.productCount === "number" && (
          <span className="text-[11px] text-muted-foreground">
            {category.productCount} items
          </span>
        )}
      </div>
    </Link>
  );
}
