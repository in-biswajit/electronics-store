"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/admin/image-uploader";
import { storeSettingsSchema, type StoreSettingsInput } from "@/lib/validations";
import { toast } from "sonner";
import type { StoreSettingsDTO } from "@/types";

export function SettingsForm({ initialData }: { initialData: StoreSettingsDTO }) {
  const router = useRouter();
  const form = useForm<StoreSettingsInput>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeName: initialData.storeName,
      tagline: initialData.tagline,
      logo: initialData.logo,
      phone: initialData.phone,
      whatsapp: initialData.whatsapp,
      email: initialData.email,
      address: initialData.address,
      googleMapsUrl: initialData.googleMapsUrl,
      businessHours: initialData.businessHours,
      instagram: initialData.instagram,
      facebook: initialData.facebook,
      youtube: initialData.youtube,
      heroHeading: initialData.heroHeading,
      heroSubheading: initialData.heroSubheading,
    },
  });

  async function onSubmit(values: StoreSettingsInput) {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save settings");
      }
      toast.success("Settings updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6 pb-10">
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Store Identity">
          <Field label="Store Name *" error={form.formState.errors.storeName?.message}>
            <Input {...form.register("storeName")} />
          </Field>
          <Field label="Tagline">
            <Input {...form.register("tagline")} />
          </Field>
          <div className="flex flex-col gap-1.5">
            <Label>Logo</Label>
            <Controller
              control={form.control}
              name="logo"
              render={({ field }) => (
                <ImageUploader
                  folder="store"
                  multiple={false}
                  value={field.value?.url ? [field.value] : []}
                  onChange={(images) => field.onChange(images[0] ?? null)}
                />
              )}
            />
          </div>
        </Section>

        <Section title="Contact Details">
          <Field label="Phone Number *" error={form.formState.errors.phone?.message}>
            <Input {...form.register("phone")} placeholder="+919876543210" />
          </Field>
          <Field label="WhatsApp Number *" error={form.formState.errors.whatsapp?.message}>
            <Input {...form.register("whatsapp")} placeholder="+919876543210" />
          </Field>
          <Field label="Email">
            <Input type="email" {...form.register("email")} />
          </Field>
          <Field label="Address">
            <Textarea rows={2} {...form.register("address")} />
          </Field>
          <Field label="Google Maps URL">
            <Input {...form.register("googleMapsUrl")} placeholder="https://maps.google.com/..." />
          </Field>
          <Field label="Business Hours">
            <Input {...form.register("businessHours")} placeholder="Mon - Sun: 10:00 AM - 9:00 PM" />
          </Field>
        </Section>

        <Section title="Social Links">
          <Field label="Instagram URL">
            <Input {...form.register("instagram")} />
          </Field>
          <Field label="Facebook URL">
            <Input {...form.register("facebook")} />
          </Field>
          <Field label="YouTube URL">
            <Input {...form.register("youtube")} />
          </Field>
        </Section>

        <Section title="Homepage Hero (fallback)">
          <p className="text-xs text-muted-foreground -mt-2">
            Shown only when there are no active banners in Banner Management.
          </p>
          <Field label="Heading">
            <Input {...form.register("heroHeading")} />
          </Field>
          <Field label="Subheading">
            <Textarea rows={2} {...form.register("heroSubheading")} />
          </Field>
        </Section>
      </div>

      <Button type="submit" size="lg" className="w-fit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Save Settings
      </Button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
