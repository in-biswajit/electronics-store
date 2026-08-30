"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import { productSchema, type ProductInput } from "@/lib/validations";
import { slugify } from "@/lib/format";
import { toast } from "sonner";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/types";

type ProductFormProps = {
  categories: CategoryDTO[];
  brands: BrandDTO[];
  initialData?: ProductDTO;
  productId?: string;
};

function toDefaultValues(product?: ProductDTO): ProductInput {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    brand: product?.brand?._id ?? "",
    category: product?.category?._id ?? "",
    sku: product?.sku ?? "",
    images: product?.images.map((img, i) => ({ ...img, order: img.order ?? i })) ?? [],
    price: product?.price ?? 0,
    mrp: product?.mrp ?? 0,
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    specifications: product?.specifications ?? [],
    warranty: product?.warranty ?? "",
    stockStatus: product?.stockStatus ?? "in_stock",
    isFeatured: product?.isFeatured ?? false,
    isPopular: product?.isPopular ?? false,
    isBestDeal: product?.isBestDeal ?? false,
    isPublished: product?.isPublished ?? true,
    seoTitle: product?.seoTitle ?? "",
    seoDescription: product?.seoDescription ?? "",
  };
}

export function ProductForm({ categories, brands, initialData, productId }: ProductFormProps) {
  const router = useRouter();
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData));
  const [discountPreview, setDiscountPreview] = useState(0);

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: toDefaultValues(initialData),
  });

  const specFields = useFieldArray({ control: form.control, name: "specifications" });

  function recalcDiscount() {
    const price = Number(form.getValues("price")) || 0;
    const mrp = Number(form.getValues("mrp")) || 0;
    if (mrp > 0 && mrp >= price) {
      setDiscountPreview(Math.round(((mrp - price) / mrp) * 100));
    } else {
      setDiscountPreview(0);
    }
  }

  async function onSubmit(values: ProductInput) {
    try {
      const res = await fetch(productId ? `/api/admin/products/${productId}` : "/api/admin/products", {
        method: productId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save product");
      }
      toast.success(productId ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6 pb-10">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Section title="Basic Information">
            <Field label="Product Name *" error={form.formState.errors.name?.message}>
              <Input
                {...form.register("name", {
                  onChange: (e) => {
                    if (!slugEdited) form.setValue("slug", slugify(e.target.value));
                  },
                })}
                placeholder="Samsung 55 inch 4K Smart TV"
              />
            </Field>
            <Field label="Slug *" error={form.formState.errors.slug?.message}>
              <Input
                {...form.register("slug", {
                  onChange: () => setSlugEdited(true),
                })}
                placeholder="samsung-55-inch-4k-smart-tv"
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Brand *" error={form.formState.errors.brand?.message}>
                <Controller
                  control={form.control}
                  name="brand"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "")}>
                      <SelectTrigger className="w-full"><SelectValue placeholder="Select brand" /></SelectTrigger>
                      <SelectContent>
                        {brands.map((b) => (
                          <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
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
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="SKU">
                <Input {...form.register("sku")} placeholder="SAM-TV-55CU7700" />
              </Field>
              <Field label="Warranty">
                <Input {...form.register("warranty")} placeholder="1 Year Comprehensive" />
              </Field>
            </div>

            <Field label="Short Description">
              <Textarea rows={2} {...form.register("shortDescription")} placeholder="One-line summary shown on product cards" />
            </Field>
            <Field label="Description">
              <Textarea rows={5} {...form.register("description")} placeholder="Detailed product description" />
            </Field>
          </Section>

          <Section title="Pricing & Availability">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Selling Price (₹) *" error={form.formState.errors.price?.message}>
                <Input
                  type="number"
                  step="1"
                  {...form.register("price", { onChange: recalcDiscount, valueAsNumber: true })}
                />
              </Field>
              <Field label="MRP (₹) *" error={form.formState.errors.mrp?.message}>
                <Input
                  type="number"
                  step="1"
                  {...form.register("mrp", { onChange: recalcDiscount, valueAsNumber: true })}
                />
              </Field>
            </div>
            {discountPreview > 0 && (
              <p className="text-sm font-medium text-primary">{discountPreview}% discount will be shown</p>
            )}

            <Field label="Stock Status">
              <Controller
                control={form.control}
                name="stockStatus"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_stock">In Stock</SelectItem>
                      <SelectItem value="limited">Limited Stock</SelectItem>
                      <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </Section>

          <Section title="Specifications">
            <div className="flex flex-col gap-2">
              {specFields.fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <Input placeholder="Display Size" {...form.register(`specifications.${index}.key`)} />
                  <Input placeholder="55 inch" {...form.register(`specifications.${index}.value`)} />
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => specFields.remove(index)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => specFields.append({ key: "", value: "" })}
              >
                <Plus className="size-4" /> Add Specification
              </Button>
            </div>
          </Section>

          <Section title="SEO">
            <Field label="SEO Title">
              <Input {...form.register("seoTitle")} placeholder="Defaults to product name" />
            </Field>
            <Field label="SEO Description">
              <Textarea rows={2} {...form.register("seoDescription")} placeholder="Defaults to short description" />
            </Field>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section title="Product Images">
            <Controller
              control={form.control}
              name="images"
              render={({ field }) => (
                <ImageUploader folder="products" value={field.value} onChange={field.onChange} multiple maxImages={8} />
              )}
            />
          </Section>

          <Section title="Visibility">
            <ToggleRow control={form.control} name="isPublished" label="Published" description="Visible on the storefront" />
            <ToggleRow control={form.control} name="isFeatured" label="Featured" description="Show in Featured Products" />
            <ToggleRow control={form.control} name="isPopular" label="Popular" description="Mark as a popular item" />
            <ToggleRow control={form.control} name="isBestDeal" label="Best Deal" description="Show in Best Deals section" />
          </Section>

          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {productId ? "Save Changes" : "Create Product"}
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
  name: "isPublished" | "isFeatured" | "isPopular" | "isBestDeal";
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
