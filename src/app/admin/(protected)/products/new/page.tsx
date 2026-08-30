import { ProductForm } from "@/components/admin/product-form";
import { getAllCategories } from "@/lib/data/categories";
import { getAllBrands } from "@/lib/data/brands";

export const metadata = { title: "Add Product" };

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([getAllCategories(), getAllBrands()]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Add Product</h1>
      <ProductForm categories={categories} brands={brands} />
    </div>
  );
}
