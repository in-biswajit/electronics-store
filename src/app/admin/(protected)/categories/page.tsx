import { CategoryManager } from "@/components/admin/category-manager";
import { getAllCategoriesWithCounts } from "@/lib/data/categories";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await getAllCategoriesWithCounts();
  return <CategoryManager initialCategories={categories} />;
}
