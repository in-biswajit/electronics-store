"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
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
import { ServiceAreaForm } from "@/components/admin/service-area-form";
import { EmptyState } from "@/components/empty-state";
import { toast } from "sonner";
import type { ServiceAreaDTO } from "@/types";
import type { ServiceAreaInput } from "@/lib/validations";

export function ServiceAreaManager({ initialAreas }: { initialAreas: ServiceAreaDTO[] }) {
  const [areas, setAreas] = useState(initialAreas);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceAreaDTO | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(area: ServiceAreaDTO) {
    setEditing(area);
    setDialogOpen(true);
  }

  async function handleSubmit(values: ServiceAreaInput) {
    try {
      const res = await fetch(editing ? `/api/admin/service-areas/${editing._id}` : "/api/admin/service-areas", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save area");
      }
      const refreshed = await fetch("/api/admin/service-areas").then((r) => r.json());
      setAreas(refreshed.areas);
      setDialogOpen(false);
      toast.success(editing ? "Area updated" : "Area created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save area");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/service-areas/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAreas((prev) => prev.filter((a) => a._id !== id));
      toast.success("Area deleted");
    } catch {
      toast.error("Failed to delete area");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Service Areas</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Area
        </Button>
      </div>

      {areas.length === 0 ? (
        <EmptyState icon={MapPin} title="No service areas yet" description="Add the cities and areas you serve." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((area) => (
            <div key={area._id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin className="size-5" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-foreground">{area.area}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{area.city}{area.pincode ? ` · ${area.pincode}` : ""}</span>
                  {!area.isActive && <Badge variant="outline">Inactive</Badge>}
                </div>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => openEdit(area)} aria-label="Edit area">
                <Pencil className="size-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Delete area" />}>
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this area?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={() => handleDelete(area._id)}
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
            <DialogTitle>{editing ? "Edit Service Area" : "Add Service Area"}</DialogTitle>
          </DialogHeader>
          <ServiceAreaForm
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
