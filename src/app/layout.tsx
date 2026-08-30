import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { WishlistProvider } from "@/context/wishlist-context";
import { StoreSettingsProvider } from "@/context/store-settings-context";
import { getStoreSettings } from "@/lib/data/settings";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Every page reads live data (products, settings, enquiries) straight from MongoDB, and admin
// changes must show up immediately on the storefront — so the whole app renders per-request
// rather than being statically prerendered at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const title = `${settings.storeName} | ${settings.tagline}`;
  const description = settings.heroSubheading;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings.storeName}`,
    },
    description,
    openGraph: {
      title,
      description,
      siteName: settings.storeName,
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    icons: settings.logo?.url ? { icon: settings.logo.url } : undefined,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getStoreSettings();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <StoreSettingsProvider settings={settings}>
          <WishlistProvider>
            {children}
            <Toaster position="top-center" richColors />
          </WishlistProvider>
        </StoreSettingsProvider>
      </body>
    </html>
  );
}
