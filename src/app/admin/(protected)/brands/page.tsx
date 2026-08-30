import { BrandManager } from "@/components/admin/brand-manager";
import { getAllBrands } from "@/lib/data/brands";

export const metadata = { title: "Brands" };

export default async function AdminBrandsPage() {
  const brands = await getAllBrands();
  return <BrandManager initialBrands={brands} />;
}
