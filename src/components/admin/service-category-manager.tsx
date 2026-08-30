"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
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
import { ServiceCategoryForm } from "@/components/admin/service-category-form";
import { EmptyState } from "@/components/empty-state";
import { toast } from "sonner";
import type { ServiceCategoryDTO } from "@/types";
import type { ServiceCategoryInput } from "@/lib/validations";

export function ServiceCategoryManager({ initialCategories }: { initialCategories: ServiceCategoryDTO[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceCategoryDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(category: ServiceCategoryDTO) {
    setEditing(category);
    setDialogOpen(true);
  }

  async function handleSubmit(values: ServiceCategoryInput) {
    try {
      const res = await fetch(
        editing ? `/api/admin/service-categories/${editing._id}` : "/api/admin/service-categories",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save category");
      }
      const refreshed = await fetch("/api/admin/service-categories").then((r) => r.json());
      setCategories(refreshed.categories);
      setDialogOpen(false);
      toast.success(editing ? "Category updated" : "Category created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/service-categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete category");
      }
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success("Category deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete category");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Service Categories</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Category
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={Wrench} title="No service categories yet" description="Add your first service category." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category._id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
                {category.image?.url ? (
                  <Image src={category.image.url} alt="" fill sizes="44px" className="object-cover" />
                ) : (
                  <Wrench className="size-5" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-foreground">{category.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{category.serviceCount ?? 0} services</span>
                  {!category.isActive && <Badge variant="outline">Inactive</Badge>}
                </div>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => openEdit(category)} aria-label="Edit category">
                <Pencil className="size-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Delete category" />}>
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this category?</AlertDialogTitle>
                    <AlertDialogDescription>
                      &quot;{category.name}&quot; will be permanently removed. This is only possible if no
                      services are assigned to it.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={() => handleDelete(category._id)}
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
            <DialogTitle>{editing ? "Edit Service Category" : "Add Service Category"}</DialogTitle>
          </DialogHeader>
          <ServiceCategoryForm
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
