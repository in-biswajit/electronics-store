"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DialogFooter } from "@/components/ui/dialog";
import { serviceAreaSchema, type ServiceAreaInput } from "@/lib/validations";
import type { ServiceAreaDTO } from "@/types";

export function ServiceAreaForm({
  initialData,
  onSubmit,
  onCancel,
}: {
  initialData?: ServiceAreaDTO;
  onSubmit: (values: ServiceAreaInput) => Promise<void>;
  onCancel: () => void;
}) {
  const form = useForm<ServiceAreaInput>({
    resolver: zodResolver(serviceAreaSchema),
    defaultValues: {
      city: initialData?.city ?? "",
      area: initialData?.area ?? "",
      pincode: initialData?.pincode ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>City *</Label>
        <Input {...form.register("city")} placeholder="Bhubaneswar" />
        {form.formState.errors.city && (
          <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Area *</Label>
        <Input {...form.register("area")} placeholder="Patia" />
        {form.formState.errors.area && (
          <p className="text-xs text-destructive">{form.formState.errors.area.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Pincode</Label>
        <Input {...form.register("pincode")} placeholder="751024" />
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
          {initialData ? "Save Changes" : "Add Area"}
        </Button>
      </DialogFooter>
    </form>
  );
}
