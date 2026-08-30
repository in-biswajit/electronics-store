"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { serviceRequestSchema, type ServiceRequestInput } from "@/lib/validations";
import { toast } from "sonner";

type ServiceRequestFormProps = {
  service: { id: string; name: string; categoryName?: string };
  onSuccess: (requestId: string, customerName: string) => void;
};

export function ServiceRequestForm({ service, onSuccess }: ServiceRequestFormProps) {
  const form = useForm<ServiceRequestInput>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      whatsapp: "",
      serviceId: service.id,
      address: "",
      area: "",
      city: "",
      pincode: "",
      preferredDate: "",
      preferredTime: "",
      problem: "",
      contactPreference: "phone",
      website: "",
    },
  });

  async function onSubmit(values: ServiceRequestInput) {
    try {
      const res = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to submit request");
      onSuccess(data.requestId, values.customerName);
    } catch {
      toast.error("Something went wrong. Please try again or call us directly.");
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg">Request Service</DialogTitle>
        <DialogDescription>
          Requesting <span className="font-medium text-foreground">{service.name}</span>
          {service.categoryName ? ` (${service.categoryName})` : ""}. Fill in your details and
          we&apos;ll get back to you shortly.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pt-1 pr-1">
        {/* Honeypot — hidden from real users via CSS, bots that autofill every field will trip it. */}
        <div className="hidden" aria-hidden="true">
          <Label htmlFor="website">Website</Label>
          <Input id="website" tabIndex={-1} autoComplete="off" {...form.register("website")} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="sr-name">Name *</Label>
            <Input id="sr-name" placeholder="Your full name" {...form.register("customerName")} />
            {form.formState.errors.customerName && (
              <p className="text-xs text-destructive">{form.formState.errors.customerName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-phone">Mobile Number *</Label>
            <Input id="sr-phone" type="tel" inputMode="tel" placeholder="10-digit number" {...form.register("phone")} />
            {form.formState.errors.phone && (
              <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-whatsapp">WhatsApp (optional)</Label>
            <Input id="sr-whatsapp" type="tel" inputMode="tel" placeholder="If different" {...form.register("whatsapp")} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sr-address">Address *</Label>
          <Input id="sr-address" placeholder="House / Flat / Street" {...form.register("address")} />
          {form.formState.errors.address && (
            <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-area">Area *</Label>
            <Input id="sr-area" {...form.register("area")} />
            {form.formState.errors.area && (
              <p className="text-xs text-destructive">{form.formState.errors.area.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-city">City *</Label>
            <Input id="sr-city" {...form.register("city")} />
            {form.formState.errors.city && (
              <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-pincode">Pincode *</Label>
            <Input id="sr-pincode" inputMode="numeric" {...form.register("pincode")} />
            {form.formState.errors.pincode && (
              <p className="text-xs text-destructive">{form.formState.errors.pincode.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sr-date">Preferred Date</Label>
            <Input id="sr-date" type="date" {...form.register("preferredDate")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Preferred Time</Label>
            <Select onValueChange={(v: string | null) => form.setValue("preferredTime", v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Any time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Morning">Morning</SelectItem>
                <SelectItem value="Afternoon">Afternoon</SelectItem>
                <SelectItem value="Evening">Evening</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sr-problem">Describe your problem or requirement *</Label>
          <Textarea id="sr-problem" rows={3} {...form.register("problem")} />
          {form.formState.errors.problem && (
            <p className="text-xs text-destructive">{form.formState.errors.problem.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label>Preferred Contact Method</Label>
          <RadioGroup
            defaultValue="phone"
            onValueChange={(v) => form.setValue("contactPreference", v as "phone" | "whatsapp")}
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

        <Button type="submit" size="lg" disabled={form.formState.isSubmitting} className="mt-1 w-full">
          {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Request Service
        </Button>
      </form>
    </>
  );
}
