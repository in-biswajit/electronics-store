import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { StickyMobileCTA } from "@/components/sticky-mobile-cta";
import { getActiveCategoriesWithCounts } from "@/lib/data/categories";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const categories = await getActiveCategoriesWithCounts();

  return (
    <>
      <Header categories={categories} />
      <main className="flex-1 pb-20 sm:pb-0">{children}</main>
      <Footer categories={categories} />
      <StickyMobileCTA />
    </>
  );
}
