"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "@/components/admin/image-uploader";
import { DialogFooter } from "@/components/ui/dialog";
import { brandSchema, type BrandInput } from "@/lib/validations";
import { slugify } from "@/lib/format";
import type { BrandDTO } from "@/types";

export function BrandForm({
  initialData,
  onSubmit,
  onCancel,
}: {
  initialData?: BrandDTO;
  onSubmit: (values: BrandInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData));
  const form = useForm<BrandInput>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      logo: initialData?.logo ?? null,
      isActive: initialData?.isActive ?? true,
      displayOrder: initialData?.displayOrder ?? 0,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Name *</Label>
        <Input
          {...form.register("name", {
            onChange: (e) => {
              if (!slugEdited) form.setValue("slug", slugify(e.target.value));
            },
          })}
        />
        {form.formState.errors.name && (
          <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Slug *</Label>
        <Input {...form.register("slug", { onChange: () => setSlugEdited(true) })} />
        {form.formState.errors.slug && (
          <p className="text-xs text-destructive">{form.formState.errors.slug.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Brand Logo</Label>
        <Controller
          control={form.control}
          name="logo"
          render={({ field }) => (
            <ImageUploader
              folder="brands"
              multiple={false}
              value={field.value ? [field.value] : []}
              onChange={(images) => field.onChange(images[0] ?? null)}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Display Order</Label>
        <Input type="number" {...form.register("displayOrder", { valueAsNumber: true })} />
      </div>

      <div className="flex items-center justify-between">
        <Label>Active</Label>
        <Controller
          control={form.control}
          name="isActive"
          render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {initialData ? "Save Changes" : "Add Brand"}
        </Button>
      </DialogFooter>
    </form>
  );
}
