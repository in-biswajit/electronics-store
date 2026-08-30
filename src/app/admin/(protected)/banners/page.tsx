import { BannerManager } from "@/components/admin/banner-manager";
import { getAllBanners } from "@/lib/data/banners";

export const metadata = { title: "Banners" };

export default async function AdminBannersPage() {
  const banners = await getAllBanners();
  return <BannerManager initialBanners={banners} />;
}
