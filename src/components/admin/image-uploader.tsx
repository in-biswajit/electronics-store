"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { GripVertical, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { ImageRef } from "@/types";

type ImageUploaderProps = {
  folder: string;
  value: ImageRef[];
  onChange: (images: ImageRef[]) => void;
  multiple?: boolean;
  maxImages?: number;
};

export function ImageUploader({ folder, value, onChange, multiple = true, maxImages }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragIndex = useRef<number | null>(null);
  const limit = maxImages ?? (multiple ? 8 : 1);

  async function uploadFiles(files: FileList) {
    const remainingSlots = limit - value.length;
    const fileList = Array.from(files).slice(0, multiple ? remainingSlots : 1);
    if (fileList.length === 0) return;

    setUploading(true);
    try {
      const uploaded: ImageRef[] = [];
      for (const file of fileList) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);
        const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Upload failed");
        }
        const data = await res.json();
        uploaded.push({ url: data.url, publicId: data.publicId, order: value.length + uploaded.length });
      }
      if (multiple) {
        onChange([...value, ...uploaded]);
      } else {
        // Replace the single image — delete the old one from Cloudinary first.
        if (value[0]?.publicId) {
          fetch("/api/admin/upload", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ publicId: value[0].publicId }),
          }).catch(() => {});
        }
        onChange(uploaded);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove(index: number) {
    const image = value[index];
    onChange(value.filter((_, i) => i !== index));
    if (image?.publicId) {
      fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: image.publicId }),
      }).catch(() => {});
    }
  }

  function handleSetPrimary(index: number) {
    if (index === 0) return;
    const next = [...value];
    const [item] = next.splice(index, 1);
    next.unshift(item);
    onChange(next.map((img, i) => ({ ...img, order: i })));
  }

  function handleDrop(index: number) {
    if (dragIndex.current === null || dragIndex.current === index) return;
    const next = [...value];
    const [item] = next.splice(dragIndex.current, 1);
    next.splice(index, 0, item);
    dragIndex.current = null;
    onChange(next.map((img, i) => ({ ...img, order: i })));
  }

  const canAddMore = value.length < limit;

  return (
    <div className="flex flex-col gap-3">
      <div className={cn("grid gap-3", multiple ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-1")}>
        {value.map((image, index) => (
          <div
            key={image.publicId || index}
            draggable={multiple}
            onDragStart={() => (dragIndex.current = index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(index)}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted",
              multiple && "cursor-grab active:cursor-grabbing"
            )}
          >
            <Image src={image.url} alt="" fill sizes="200px" className="object-cover" />
            {multiple && index === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                Primary
              </span>
            )}
            <div className="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-1.5 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
              {multiple && index !== 0 && (
                <Button
                  type="button"
                  size="icon-xs"
                  variant="secondary"
                  aria-label="Set as primary image"
                  onClick={() => handleSetPrimary(index)}
                >
                  <Star className="size-3" />
                </Button>
              )}
              <Button
                type="button"
                size="icon-xs"
                variant="destructive"
                aria-label="Remove image"
                onClick={() => handleRemove(index)}
              >
                <Trash2 className="size-3" />
              </Button>
            </div>
            {multiple && (
              <GripVertical className="absolute right-1 bottom-1 size-4 text-white/70 drop-shadow" />
            )}
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <ImagePlus className="size-5" />
                <span className="text-xs">Add Image</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={multiple}
        hidden
        onChange={(e) => e.target.files && uploadFiles(e.target.files)}
      />
      <p className="text-xs text-muted-foreground">
        {multiple
          ? "Drag to reorder. The first image is used as the primary photo."
          : "PNG, JPG or WEBP up to 5MB."}
      </p>
    </div>
  );
}
