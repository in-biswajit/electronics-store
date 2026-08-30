import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default async function TermsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">Terms &amp; Conditions</h1>
      <div className="flex flex-col gap-4 text-sm text-muted-foreground">
        <p>
          Welcome to {settings.storeName}. By using this website, you agree to the following
          terms.
        </p>
        <p>
          <strong className="text-foreground">Product information:</strong> Prices, discounts and
          availability shown on this website are indicative and subject to change without notice.
          Please confirm final pricing and stock with our team before visiting the store.
        </p>
        <p>
          <strong className="text-foreground">No online transactions:</strong> This website does
          not process online payments or orders. All purchases are completed in person or over a
          call after you submit an enquiry.
        </p>
        <p>
          <strong className="text-foreground">Warranty:</strong> Warranty terms are as specified
          by the respective product manufacturer and are honoured as per manufacturer policy.
        </p>
        <p>
          <strong className="text-foreground">Contact:</strong> For any questions about these
          terms, reach us at {settings.phone || settings.email}.
        </p>
      </div>
    </div>
  );
}
