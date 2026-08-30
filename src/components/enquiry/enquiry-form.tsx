"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { enquirySchema, type EnquiryInput } from "@/lib/validations";
import { toast } from "sonner";

type EnquiryFormProps = {
  product?: { id: string; name: string };
  onSuccess: () => void;
};

export function EnquiryForm({ product, onSuccess }: EnquiryFormProps) {
  const form = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      whatsapp: "",
      message: "",
      preferredContact: "phone",
      productId: product?.id ?? "",
      productName: product?.name ?? "",
    },
  });

  async function onSubmit(values: EnquiryInput) {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to submit enquiry");
      onSuccess();
    } catch {
      toast.error("Something went wrong. Please try again or call us directly.");
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg">
          {product ? "Get the Best Price" : "Send an Enquiry"}
        </DialogTitle>
        <DialogDescription>
          {product
            ? `Share your details and we'll get back to you with the best price for ${product.name}.`
            : "Tell us what you need and our team will help you find the best option."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 pt-1">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="enquiry-name">Name *</Label>
          <Input id="enquiry-name" placeholder="Your full name" {...form.register("name")} />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="enquiry-phone">Mobile Number *</Label>
          <Input
            id="enquiry-phone"
            type="tel"
            inputMode="tel"
            placeholder="10-digit mobile number"
            {...form.register("phone")}
          />
          {form.formState.errors.phone && (
            <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="enquiry-whatsapp">WhatsApp Number (optional)</Label>
          <Input
            id="enquiry-whatsapp"
            type="tel"
            inputMode="tel"
            placeholder="If different from mobile number"
            {...form.register("whatsapp")}
          />
          {form.formState.errors.whatsapp && (
            <p className="text-xs text-destructive">{form.formState.errors.whatsapp.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="enquiry-message">Message (optional)</Label>
          <Textarea
            id="enquiry-message"
            rows={3}
            placeholder="Any specific requirement..."
            {...form.register("message")}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Preferred Contact Method</Label>
          <RadioGroup
            defaultValue="phone"
            onValueChange={(value) =>
              form.setValue("preferredContact", value as "phone" | "whatsapp")
            }
            className="flex gap-4"
          >
            <label className="flex items-center gap-2 text-sm">
              <RadioGroupItem value="phone" /> Phone
            </label>
            <label className="flex items-center gap-2 text-sm">
              <RadioGroupItem value="whatsapp" /> WhatsApp
            </label>
          </RadioGroup>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="mt-1 w-full"
        >
          {form.formState.isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Submit Enquiry
        </Button>
      </form>
    </>
  );
}
