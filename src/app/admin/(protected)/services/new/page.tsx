import { ServiceForm } from "@/components/admin/service-form";
import { getAllServiceCategories } from "@/lib/data/service-categories";

export const metadata = { title: "Add Service" };

export default async function NewServicePage() {
  const categories = await getAllServiceCategories();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Add Service</h1>
      <ServiceForm categories={categories} />
    </div>
  );
}
