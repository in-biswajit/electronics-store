"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { formatPrice } from "@/lib/format";
import { toast } from "sonner";
import { Package } from "lucide-react";
import type { ProductDTO } from "@/types";

export function ProductTable({ initialProducts }: { initialProducts: ProductDTO[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.brand?.name.toLowerCase().includes(term)
    );
  }, [products, search]);

  async function togglePublished(product: ProductDTO, value: boolean) {
    setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, isPublished: value } : p)));
    const res = await fetch(`/api/admin/products/${product._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: value }),
    });
    if (!res.ok) {
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, isPublished: !value } : p)));
      toast.error("Failed to update product");
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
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
            placeholder="Search products..."
            className="pl-9"
          />
        </div>
        <Button render={<Link href="/admin/products/new" />} size="sm">
          <Plus className="size-4" /> Add Product
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="No products found" description="Try a different search or add a new product." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product._id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.images[0]?.url && (
                          <Image src={product.images[0].url} alt="" fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-foreground">{product.name}</span>
                        <span className="text-xs text-muted-foreground">{product.brand?.name}</span>
                      </div>
                      <div className="hidden gap-1 sm:flex">
                        {product.isFeatured && <Badge variant="secondary">Featured</Badge>}
                        {product.isBestDeal && <Badge variant="secondary">Best Deal</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{product.category?.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{formatPrice(product.price)}</span>
                      {product.discountPercent > 0 && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatPrice(product.mrp)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={
                        product.stockStatus === "in_stock"
                          ? "border-success/30 text-success"
                          : product.stockStatus === "limited"
                            ? "border-amber-500/30 text-amber-600"
                            : "border-muted-foreground/30 text-muted-foreground"
                      }
                    >
                      {product.stockStatus.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={product.isPublished}
                      onCheckedChange={(value) => togglePublished(product, value)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        render={<Link href={`/admin/products/${product._id}/edit`} aria-label="Edit product" />}
                        variant="ghost"
                        size="icon-sm"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label="Delete product" />}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove &quot;{product.name}&quot; and its images. This
                              action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-white hover:bg-destructive/90"
                              disabled={deletingId === product._id}
                              onClick={() => handleDelete(product._id)}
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
