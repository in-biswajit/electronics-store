import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPolicyPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">Privacy Policy</h1>
      <div className="flex flex-col gap-4 text-sm text-muted-foreground">
        <p>
          {settings.storeName} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This page
          explains what information we collect through this website and how it is used.
        </p>
        <p>
          <strong className="text-foreground">Information we collect:</strong> When you submit an
          enquiry form, we collect your name, mobile number, optional WhatsApp number, and any
          message you provide. We do not require you to create an account, and we do not collect
          payment information through this website.
        </p>
        <p>
          <strong className="text-foreground">How we use it:</strong> Enquiry details are used
          solely to contact you about product pricing and availability. We do not sell or share
          your information with third parties.
        </p>
        <p>
          <strong className="text-foreground">Wishlist:</strong> Products you save to your
          wishlist are stored only in your browser&apos;s local storage and are never sent to our
          servers.
        </p>
        <p>
          <strong className="text-foreground">Contact:</strong> For any privacy-related questions,
          please contact us at {settings.email || settings.phone}.
        </p>
      </div>
    </div>
  );
}
