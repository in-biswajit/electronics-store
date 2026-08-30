import Link from "next/link";
import { Wrench } from "lucide-react";
import { RequestServiceButton } from "@/components/services/request-service-button";
import { getActiveServiceCategoriesWithCounts } from "@/lib/data/service-categories";
import { getActiveServices } from "@/lib/data/services";
import type { CategoryDTO } from "@/types";

/**
 * Bridges the product and service catalogs: given a product's category (e.g. "AC"), finds the
 * matching service category (e.g. "AC Services") by name and prompts the customer toward
 * installation/repair/maintenance for that kind of product. Matching is name-based rather than
 * a stored link, since service categories are already named after their product counterpart.
 */
export async function ProductServicePrompt({ productCategory }: { productCategory: CategoryDTO | null }) {
  if (!productCategory) return null;

  const serviceCategories = await getActiveServiceCategoriesWithCounts();
  // Exact match on the service category name with its " Services" suffix stripped (e.g.
  // "TV Services" -> "TV"), not a substring check — "TV" is a substring of "CCTV Services"
  // too, which would otherwise wrongly match TV products to the CCTV service category.
  const matchedCategory = serviceCategories.find(
    (sc) => sc.name.replace(/\s*Services$/i, "").toLowerCase() === productCategory.name.toLowerCase()
  );
  if (!matchedCategory) return null;

  const services = await getActiveServices(matchedCategory.slug);
  if (services.length === 0) return null;

  const installationService = services.find((s) => s.name.toLowerCase().includes("installation"));
  const otherServices = services.filter((s) => s._id !== installationService?._id).slice(0, 3);

  const headingSuffix = productCategory.name.toUpperCase() === "TV" ? " or Wall Mounting" : "";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Wrench className="size-4.5" />
        </span>
        <div>
          <p className="text-sm font-bold text-foreground">
            Need {productCategory.name} Installation{headingSuffix}?
          </p>
          <p className="text-xs text-muted-foreground">
            We also provide professional {productCategory.name.toLowerCase()} installation and repair services.
          </p>
        </div>
      </div>

      {installationService ? (
        <RequestServiceButton
          service={{ id: installationService._id, name: installationService.name, categoryName: matchedCategory.name }}
          size="sm"
          label={`Book ${installationService.name}`}
          className="w-fit"
        />
      ) : (
        <Link href={`/services?category=${matchedCategory.slug}`} className="w-fit text-sm font-medium text-primary hover:underline">
          View {matchedCategory.name}
        </Link>
      )}

      {otherServices.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {otherServices.map((service) => (
            <Link
              key={service._id}
              href={`/service/${service.slug}`}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:border-primary/40"
            >
              {service.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
