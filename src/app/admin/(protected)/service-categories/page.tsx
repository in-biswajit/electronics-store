import { ServiceCategoryManager } from "@/components/admin/service-category-manager";
import { getAllServiceCategoriesWithCounts } from "@/lib/data/service-categories";

export const metadata = { title: "Service Categories" };

export default async function AdminServiceCategoriesPage() {
  const categories = await getAllServiceCategoriesWithCounts();
  return <ServiceCategoryManager initialCategories={categories} />;
}
