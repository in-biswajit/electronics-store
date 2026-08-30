"use client";

import { useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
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
import { BannerForm } from "@/components/admin/banner-form";
import { EmptyState } from "@/components/empty-state";
import { toast } from "sonner";
import type { BannerDTO } from "@/types";
import type { BannerInput } from "@/lib/validations";

export function BannerManager({ initialBanners }: { initialBanners: BannerDTO[] }) {
  const [banners, setBanners] = useState(initialBanners);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BannerDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(banner: BannerDTO) {
    setEditing(banner);
    setDialogOpen(true);
  }

  async function handleSubmit(values: BannerInput) {
    try {
      const res = await fetch(editing ? `/api/admin/banners/${editing._id}` : "/api/admin/banners", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save banner");
      }
      const refreshed = await fetch("/api/admin/banners").then((r) => r.json());
      setBanners(refreshed.banners);
      setDialogOpen(false);
      toast.success(editing ? "Banner updated" : "Banner created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save banner");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setBanners((prev) => prev.filter((b) => b._id !== id));
      toast.success("Banner deleted");
    } catch {
      toast.error("Failed to delete banner");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Homepage Banners</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Banner
        </Button>
      </div>

      {banners.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No banners yet" description="Add a promotional banner for your homepage." />
      ) : (
        <div className="flex flex-col gap-3">
          {banners.map((banner) => (
            <div key={banner._id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                {banner.image.url && <Image src={banner.image.url} alt="" fill sizes="112px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-foreground">{banner.heading}</span>
                <span className="truncate text-xs text-muted-foreground">{banner.description}</span>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="outline">Order: {banner.displayOrder}</Badge>
                  {!banner.isActive && <Badge variant="outline">Inactive</Badge>}
                </div>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => openEdit(banner)} aria-label="Edit banner">
                <Pencil className="size-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Delete banner" />}>
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this banner?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={() => handleDelete(banner._id)}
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
            <DialogTitle>{editing ? "Edit Banner" : "Add Banner"}</DialogTitle>
          </DialogHeader>
          <BannerForm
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
