import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { getStoreSettings } from "@/lib/data/settings";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with us for product enquiries, pricing and support.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Get in Touch</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Have a question about a product or need the best price? We&apos;re here to help.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-8">
        {settings.address && (
          <InfoRow icon={MapPin} label="Visit Us" value={settings.address} />
        )}
        {settings.phone && <InfoRow icon={Phone} label="Call Us" value={settings.phone} />}
        {settings.email && <InfoRow icon={Mail} label="Email" value={settings.email} />}
        {settings.businessHours && (
          <InfoRow icon={Clock} label="Business Hours" value={settings.businessHours} />
        )}

        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <CallButton size="lg" className="flex-1" />
          <WhatsAppButton size="lg" className="flex-1" />
          <GetBestPriceButton label="Send Enquiry" showIcon={false} size="lg" className="flex-1" />
        </div>

        {settings.googleMapsUrl && (
          <a
            href={settings.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-sm font-medium text-primary hover:underline"
          >
            View on Google Maps
          </a>
        )}
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4.5" />
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}
