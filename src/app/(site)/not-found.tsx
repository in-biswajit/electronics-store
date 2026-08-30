import Link from "next/link";
import { PackageX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function SiteNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 sm:px-6">
      <EmptyState
        icon={PackageX}
        title="Page not found"
        description="The page or product you're looking for doesn't exist or may have been removed."
        action={
          <Button render={<Link href="/products" />} className="mt-1">
            Browse Products
          </Button>
        }
      />
    </div>
  );
}
