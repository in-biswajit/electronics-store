import { ProductGridSkeleton } from "@/components/loading-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <div className="hidden w-64 shrink-0 lg:block">
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
