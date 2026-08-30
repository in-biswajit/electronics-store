"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import { DialogFooter } from "@/components/ui/dialog";
import { categorySchema, type CategoryInput } from "@/lib/validations";
import { slugify } from "@/lib/format";
import { CATEGORY_ICON_NAMES, CategoryIcon } from "@/lib/category-icons";
import type { CategoryDTO } from "@/types";

export function CategoryForm({
  initialData,
  onSubmit,
  onCancel,
}: {
  initialData?: CategoryDTO;
  onSubmit: (values: CategoryInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData));
  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      icon: initialData?.icon ?? "Cpu",
      image: initialData?.image ?? null,
      isActive: initialData?.isActive ?? true,
      displayOrder: initialData?.displayOrder ?? 0,
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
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
        <Label>Icon</Label>
        <Controller
          control={form.control}
          name="icon"
          render={({ field }) => (
            <Select value={field.value || "Cpu"} onValueChange={(v) => v && field.onChange(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_ICON_NAMES.map((name) => (
                  <SelectItem key={name} value={name}>
                    <CategoryIcon name={name} className="size-4" /> {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Category Image</Label>
        <Controller
          control={form.control}
          name="image"
          render={({ field }) => (
            <ImageUploader
              folder="categories"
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
          {initialData ? "Save Changes" : "Add Category"}
        </Button>
      </DialogFooter>
    </form>
  );
}
