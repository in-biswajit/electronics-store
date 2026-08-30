"use client";

import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { StoreLogo } from "@/components/store-logo";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/icons/social-icons";
import { useStoreSettings } from "@/context/store-settings-context";
import { buildTelLink, buildWhatsAppLink } from "@/lib/whatsapp";
import type { CategoryDTO } from "@/types";

export function Footer({ categories }: { categories: CategoryDTO[] }) {
  const settings = useStoreSettings();
  const year = new Date().getFullYear();

  const socials = [
    { href: settings.instagram, Icon: InstagramIcon, label: "Instagram" },
    { href: settings.facebook, Icon: FacebookIcon, label: "Facebook" },
    { href: settings.youtube, Icon: YoutubeIcon, label: "YouTube" },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <StoreLogo />
          <p className="text-sm text-muted-foreground">{settings.tagline}</p>
          {socials.length > 0 && (
            <div className="mt-2 flex items-center gap-3">
              {socials.map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-foreground">Categories</p>
          {categories.slice(0, 6).map((category) => (
            <Link
              key={category._id}
              href={`/category/${category.slug}`}
              className="text-sm text-muted-foreground hover:text-primary"
            >
              {category.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-foreground">Company</p>
          <Link href="/products" className="text-sm text-muted-foreground hover:text-primary">
            All Products
          </Link>
          <Link href="/services" className="text-sm text-muted-foreground hover:text-primary">
            Services &amp; Repair
          </Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">
            Contact Us
          </Link>
          <Link href="/wishlist" className="text-sm text-muted-foreground hover:text-primary">
            Wishlist
          </Link>
          <Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">
            Terms &amp; Conditions
          </Link>
        </div>

        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-semibold text-foreground">Get in Touch</p>
          {settings.address && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0" /> {settings.address}
            </p>
          )}
          {settings.phone && (
            <a
              href={buildTelLink(settings.phone)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <Phone className="size-4 shrink-0" /> {settings.phone}
            </a>
          )}
          {settings.whatsapp && (
            <a
              href={buildWhatsAppLink(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0">
                <path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.5.1-1.5-.7-2.5-1.3-3.5-3-.3-.5.3-.4.7-1.4.1-.2 0-.4 0-.5-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.6 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.6-.4Z" />
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
              </svg>
              WhatsApp Us
            </a>
          )}
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <Mail className="size-4 shrink-0" /> {settings.email}
            </a>
          )}
          {settings.businessHours && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4 shrink-0" /> {settings.businessHours}
            </p>
          )}
          {settings.googleMapsUrl && (
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary hover:underline"
            >
              View on Google Maps
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {year} {settings.storeName}. All rights reserved.
      </div>
    </footer>
  );
}
