"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BrandForm } from "@/components/admin/brand-form";
import { EmptyState } from "@/components/empty-state";
import { toast } from "sonner";
import type { BrandDTO } from "@/types";
import type { BrandInput } from "@/lib/validations";

export function BrandManager({ initialBrands }: { initialBrands: BrandDTO[] }) {
  const [brands, setBrands] = useState(initialBrands);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BrandDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(brand: BrandDTO) {
    setEditing(brand);
    setDialogOpen(true);
  }

  async function handleSubmit(values: BrandInput) {
    try {
      const res = await fetch(editing ? `/api/admin/brands/${editing._id}` : "/api/admin/brands", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save brand");
      }
      const refreshed = await fetch("/api/admin/brands").then((r) => r.json());
      setBrands(refreshed.brands);
      setDialogOpen(false);
      toast.success(editing ? "Brand updated" : "Brand created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save brand");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete brand");
      }
      setBrands((prev) => prev.filter((b) => b._id !== id));
      toast.success("Brand deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete brand");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Brands</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Brand
        </Button>
      </div>

      {brands.length === 0 ? (
        <EmptyState icon={Tag} title="No brands yet" description="Add your first brand to get started." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <div key={brand._id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                {brand.logo?.url ? (
                  <Image src={brand.logo.url} alt="" fill sizes="44px" className="object-contain p-1" />
                ) : (
                  <Tag className="size-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-foreground">{brand.name}</span>
                {!brand.isActive && <Badge variant="outline">Inactive</Badge>}
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => openEdit(brand)} aria-label="Edit brand">
                <Pencil className="size-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Delete brand" />}>
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this brand?</AlertDialogTitle>
                    <AlertDialogDescription>
                      &quot;{brand.name}&quot; will be permanently removed. This is only possible if no
                      products are assigned to it.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={() => handleDelete(brand._id)}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Brand" : "Add Brand"}</DialogTitle>
          </DialogHeader>
          <BrandForm
            key={editing?._id ?? "new"}
            initialData={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
