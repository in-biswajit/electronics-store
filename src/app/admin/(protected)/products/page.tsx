import { ProductTable } from "@/components/admin/product-table";
import { getAllProductsForAdmin } from "@/lib/data/products";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getAllProductsForAdmin();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Products</h1>
      <ProductTable initialProducts={products} />
    </div>
  );
}
