import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/admin/service-form";
import { getServiceById } from "@/lib/data/services";
import { getAllServiceCategories } from "@/lib/data/service-categories";

export const metadata = { title: "Edit Service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [service, categories] = await Promise.all([getServiceById(id), getAllServiceCategories()]);

  if (!service) notFound();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Edit Service</h1>
      <ServiceForm categories={categories} initialData={service} serviceId={id} />
    </div>
  );
}
