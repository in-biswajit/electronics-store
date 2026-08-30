"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Menu, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { StoreLogo } from "@/components/store-logo";
import { SearchBar } from "@/components/search-bar";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { useWishlist } from "@/context/wishlist-context";
import { useStoreSettings } from "@/context/store-settings-context";
import { buildTelLink } from "@/lib/whatsapp";
import type { CategoryDTO } from "@/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "All Products" },
  { href: "/services", label: "Services & Repair" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/contact", label: "Contact" },
];

export function Header({ categories }: { categories: CategoryDTO[] }) {
  const { count } = useWishlist();
  const settings = useStoreSettings();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      {/* Desktop top bar */}
      <div className="hidden border-b border-border/60 bg-muted/40 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-muted-foreground">
          <span>{settings.tagline}</span>
          <div className="flex items-center gap-4">
            {settings.address && <span className="hidden lg:inline">{settings.address}</span>}
            {settings.phone && (
              <a href={buildTelLink(settings.phone)} className="flex items-center gap-1 hover:text-foreground">
                <Phone className="size-3" /> {settings.phone}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        {/* Mobile menu trigger */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Open menu" />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
            <SheetHeader className="border-b border-border p-4">
              <StoreLogo />
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
              <p className="mt-3 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Categories
              </p>
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/category/${category.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-2 border-t border-border p-4">
              <CallButton className="w-full" />
              <WhatsAppButton className="w-full" />
            </div>
          </SheetContent>
        </Sheet>

        <StoreLogo className="shrink-0" />

        {/* Desktop search + categories */}
        <div className="hidden flex-1 items-center gap-6 sm:flex">
          <SearchBar className="max-w-md" />
          <nav className="flex shrink-0 items-center gap-5">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category._id}
                href={`/category/${category.slug}`}
                className="text-sm font-medium whitespace-nowrap text-foreground/80 hover:text-primary"
              >
                {category.name}
              </Link>
            ))}
            <Link href="/products" className="text-sm font-medium whitespace-nowrap text-foreground/80 hover:text-primary">
              All Products
            </Link>
            <Link href="/services" className="text-sm font-medium whitespace-nowrap text-primary hover:underline">
              Services &amp; Repair
            </Link>
          </nav>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:ml-0 sm:gap-2">
          {/* Mobile search trigger */}
          <Sheet open={mobileSearchOpen} onOpenChange={setMobileSearchOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Search" />
              }
            >
              <Search className="size-5" />
            </SheetTrigger>
            <SheetContent side="top" className="p-4">
              <SheetHeader className="sr-only">
                <SheetTitle>Search products</SheetTitle>
              </SheetHeader>
              <SearchBar autoFocus onNavigate={() => setMobileSearchOpen(false)} />
            </SheetContent>
          </Sheet>

          <Button
            render={<Link href="/wishlist" aria-label="Wishlist" />}
            variant="ghost"
            size="icon"
            className="relative"
          >
            <Heart className="size-5" />
            {count > 0 && (
              <span
                className={cn(
                  "absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
                )}
              >
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Button>

          <div className="hidden sm:block">
            <WhatsAppButton size="sm" />
          </div>
        </div>
      </div>
    </header>
  );
}
