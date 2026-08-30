import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getProductById } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/categories";
import { getAllBrands } from "@/lib/data/brands";

export const metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    getProductById(id),
    getAllCategories(),
    getAllBrands(),
  ]);

  if (!product) notFound();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Edit Product</h1>
      <ProductForm categories={categories} brands={brands} initialData={product} productId={id} />
    </div>
  );
}
