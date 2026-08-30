"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { EmptyState } from "@/components/empty-state";
import { formatServicePricing } from "@/lib/format";
import { toast } from "sonner";
import type { ServiceDTO } from "@/types";

export function ServiceTable({ initialServices }: { initialServices: ServiceDTO[] }) {
  const [services, setServices] = useState(initialServices);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter(
      (s) => s.name.toLowerCase().includes(term) || s.category?.name.toLowerCase().includes(term)
    );
  }, [services, search]);

  async function toggleActive(service: ServiceDTO, value: boolean) {
    setServices((prev) => prev.map((s) => (s._id === service._id ? { ...s, isActive: value } : s)));
    const res = await fetch(`/api/admin/services/${service._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...service, category: service.category?._id ?? "", isActive: value }),
    });
    if (!res.ok) {
      setServices((prev) => prev.map((s) => (s._id === service._id ? { ...s, isActive: !value } : s)));
      toast.error("Failed to update service");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setServices((prev) => prev.filter((s) => s._id !== id));
      toast.success("Service deleted");
    } catch {
      toast.error("Failed to delete service");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="pl-9"
          />
        </div>
        <Button render={<Link href="/admin/services/new" />} size="sm">
          <Plus className="size-4" /> Add Service
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Wrench} title="No services found" description="Try a different search or add a new service." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Pricing</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((service) => (
                <tr key={service._id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {service.image?.url && (
                          <Image src={service.image.url} alt="" fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-foreground">{service.name}</span>
                        {service.isFeatured && <Badge variant="secondary" className="w-fit">Featured</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{service.category?.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatServicePricing(service.pricingType, service.startingPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <Switch checked={service.isActive} onCheckedChange={(value) => toggleActive(service, value)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        render={<Link href={`/admin/services/${service._id}/edit`} aria-label="Edit service" />}
                        variant="ghost"
                        size="icon-sm"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label="Delete service" />}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove &quot;{service.name}&quot;. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-white hover:bg-destructive/90"
                              onClick={() => handleDelete(service._id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
