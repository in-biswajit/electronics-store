"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "@/components/admin/image-uploader";
import { DialogFooter } from "@/components/ui/dialog";
import { bannerSchema, type BannerInput } from "@/lib/validations";
import type { BannerDTO } from "@/types";

export function BannerForm({
  initialData,
  onSubmit,
  onCancel,
}: {
  initialData?: BannerDTO;
  onSubmit: (values: BannerInput) => Promise<void>;
  onCancel: () => void;
}) {
  const form = useForm<BannerInput>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      image: initialData?.image ?? { url: "", publicId: "" },
      heading: initialData?.heading ?? "",
      description: initialData?.description ?? "",
      ctaText: initialData?.ctaText ?? "Explore Products",
      ctaLink: initialData?.ctaLink ?? "/products",
      isActive: initialData?.isActive ?? true,
      displayOrder: initialData?.displayOrder ?? 0,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Banner Image *</Label>
        <Controller
          control={form.control}
          name="image"
          render={({ field }) => (
            <ImageUploader
              folder="banners"
              multiple={false}
              value={field.value?.url ? [field.value] : []}
              onChange={(images) => field.onChange(images[0] ?? { url: "", publicId: "" })}
            />
          )}
        />
        {form.formState.errors.image?.url && (
          <p className="text-xs text-destructive">Banner image is required</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Heading *</Label>
        <Input {...form.register("heading")} placeholder="Season Sale — Up to 30% Off" />
        {form.formState.errors.heading && (
          <p className="text-xs text-destructive">{form.formState.errors.heading.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Description</Label>
        <Textarea rows={2} {...form.register("description")} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>CTA Text</Label>
          <Input {...form.register("ctaText")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>CTA Link</Label>
          <Input {...form.register("ctaLink")} placeholder="/products" />
        </div>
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
          {initialData ? "Save Changes" : "Add Banner"}
        </Button>
      </DialogFooter>
    </form>
  );
}
