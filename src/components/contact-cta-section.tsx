import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";

export function ContactCtaSection() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-accent/40 px-6 py-10 text-center sm:py-14">
      <h2 className="text-xl font-bold text-foreground sm:text-2xl">
        Looking for something specific?
      </h2>
      <p className="max-w-md text-sm text-muted-foreground sm:text-base">
        Tell us what you need and we&apos;ll help you find the best option.
      </p>
      <GetBestPriceButton label="Send Enquiry" size="lg" className="mt-2" showIcon={false} />
    </div>
  );
}
