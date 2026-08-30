"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import { serviceSchema, type ServiceInput } from "@/lib/validations";
import { slugify } from "@/lib/format";
import { toast } from "sonner";
import type { ServiceCategoryDTO, ServiceDTO } from "@/types";

type ServiceFormProps = {
  categories: ServiceCategoryDTO[];
  initialData?: ServiceDTO;
  serviceId?: string;
};

function linesToList(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function listToLines(value: string[]): string {
  return value.join("\n");
}

function toDefaultValues(service?: ServiceDTO): ServiceInput {
  return {
    name: service?.name ?? "",
    slug: service?.slug ?? "",
    category: service?.category?._id ?? "",
    shortDescription: service?.shortDescription ?? "",
    description: service?.description ?? "",
    image: service?.image ?? null,
    problemsCovered: service?.problemsCovered ?? [],
    serviceIncludes: service?.serviceIncludes ?? [],
    estimatedDuration: service?.estimatedDuration ?? "",
    pricingType: service?.pricingType ?? "get_quote",
    startingPrice: service?.startingPrice ?? 0,
    serviceAreas: service?.serviceAreas ?? [],
    faqs: service?.faqs ?? [],
    isActive: service?.isActive ?? true,
    isFeatured: service?.isFeatured ?? false,
    displayOrder: service?.displayOrder ?? 0,
    seoTitle: service?.seoTitle ?? "",
    seoDescription: service?.seoDescription ?? "",
  };
}

export function ServiceForm({ categories, initialData, serviceId }: ServiceFormProps) {
  const router = useRouter();
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData));

  const form = useForm<ServiceInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: toDefaultValues(initialData),
  });

  const faqFields = useFieldArray({ control: form.control, name: "faqs" });
  const pricingType = useWatch({ control: form.control, name: "pricingType" });

  async function onSubmit(values: ServiceInput) {
    try {
      const res = await fetch(serviceId ? `/api/admin/services/${serviceId}` : "/api/admin/services", {
        method: serviceId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save service");
      }
      toast.success(serviceId ? "Service updated" : "Service created");
      router.push("/admin/services");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save service");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6 pb-10">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Section title="Basic Information">
            <Field label="Service Name *" error={form.formState.errors.name?.message}>
              <Input
                {...form.register("name", {
                  onChange: (e) => {
                    if (!slugEdited) form.setValue("slug", slugify(e.target.value));
                  },
                })}
                placeholder="AC Repair"
              />
            </Field>
            <Field label="Slug *" error={form.formState.errors.slug?.message}>
              <Input {...form.register("slug", { onChange: () => setSlugEdited(true) })} placeholder="ac-repair" />
            </Field>

            <Field label="Category *" error={form.formState.errors.category?.message}>
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "")}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Short Description">
              <Textarea rows={2} {...form.register("shortDescription")} placeholder="One-line summary shown on service cards" />
            </Field>
            <Field label="Full Description">
              <Textarea rows={5} {...form.register("description")} placeholder="Detailed description of the service" />
            </Field>
            <Field label="Estimated Duration">
              <Input {...form.register("estimatedDuration")} placeholder="30–90 minutes" />
            </Field>
          </Section>

          <Section title="Problems Covered">
            <p className="text-xs text-muted-foreground -mt-2">One problem per line.</p>
            <Controller
              control={form.control}
              name="problemsCovered"
              render={({ field }) => (
                <Textarea
                  rows={4}
                  placeholder={"AC not cooling\nWater leakage\nStrange noise"}
                  defaultValue={listToLines(field.value)}
                  onChange={(e) => field.onChange(linesToList(e.target.value))}
                />
              )}
            />
          </Section>

          <Section title="Service Includes">
            <p className="text-xs text-muted-foreground -mt-2">One item per line.</p>
            <Controller
              control={form.control}
              name="serviceIncludes"
              render={({ field }) => (
                <Textarea
                  rows={4}
                  placeholder={"Problem diagnosis\nRepair of faulty parts"}
                  defaultValue={listToLines(field.value)}
                  onChange={(e) => field.onChange(linesToList(e.target.value))}
                />
              )}
            />
          </Section>

          <Section title="Service Areas">
            <p className="text-xs text-muted-foreground -mt-2">One area per line (e.g. city or locality names).</p>
            <Controller
              control={form.control}
              name="serviceAreas"
              render={({ field }) => (
                <Textarea
                  rows={3}
                  placeholder={"Bhubaneswar\nCuttack\nKhordha"}
                  defaultValue={listToLines(field.value)}
                  onChange={(e) => field.onChange(linesToList(e.target.value))}
                />
              )}
            />
          </Section>

          <Section title="FAQs">
            <div className="flex flex-col gap-3">
              {faqFields.fields.map((field, index) => (
                <div key={field.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    <Input placeholder="Question" {...form.register(`faqs.${index}.question`)} />
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => faqFields.remove(index)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                  <Textarea rows={2} placeholder="Answer" {...form.register(`faqs.${index}.answer`)} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => faqFields.append({ question: "", answer: "" })}
              >
                <Plus className="size-4" /> Add FAQ
              </Button>
            </div>
          </Section>

          <Section title="SEO">
            <Field label="SEO Title">
              <Input {...form.register("seoTitle")} placeholder="Defaults to service name" />
            </Field>
            <Field label="SEO Description">
              <Textarea rows={2} {...form.register("seoDescription")} placeholder="Defaults to short description" />
            </Field>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section title="Service Image">
            <Controller
              control={form.control}
              name="image"
              render={({ field }) => (
                <ImageUploader
                  folder="services"
                  multiple={false}
                  value={field.value?.url ? [field.value] : []}
                  onChange={(images) => field.onChange(images[0] ?? null)}
                />
              )}
            />
          </Section>

          <Section title="Pricing">
            <Field label="Pricing Type">
              <Controller
                control={form.control}
                name="pricingType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="get_quote">Get Service Quote</SelectItem>
                      <SelectItem value="contact_for_price">Contact for Price</SelectItem>
                      <SelectItem value="starting_from">Starting From</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            {pricingType === "starting_from" && (
              <Field label="Starting Price (₹)">
                <Input type="number" {...form.register("startingPrice", { valueAsNumber: true })} />
              </Field>
            )}
          </Section>

          <Section title="Visibility">
            <Field label="Display Order">
              <Input type="number" {...form.register("displayOrder", { valueAsNumber: true })} />
            </Field>
            <ToggleRow control={form.control} name="isActive" label="Active" description="Visible on the storefront" />
            <ToggleRow control={form.control} name="isFeatured" label="Featured" description="Show in Popular Services" />
          </Section>

          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {serviceId ? "Save Changes" : "Create Service"}
          </Button>
        </div>
      </div>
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

function ToggleRow({
  control,
  name,
  label,
  description,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  name: "isActive" | "isFeatured";
  label: string;
  description: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
          <Switch checked={field.value} onCheckedChange={field.onChange} />
        </div>
      )}
    />
  );
}
