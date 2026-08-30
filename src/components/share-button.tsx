"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ShareButton({ title, text }: { title: string; text?: string }) {
  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // User cancelled the share sheet — no action needed.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy link. Please copy it from the address bar.");
    }
  }

  return (
    <Button type="button" variant="outline" size="icon" onClick={handleShare} aria-label="Share product">
      <Share2 className="size-4" />
    </Button>
  );
}
