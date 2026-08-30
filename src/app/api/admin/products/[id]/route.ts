import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import { toProductDTO } from "@/lib/serializers";
import { productSchema } from "@/lib/validations";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const product = demoStore.getProductById(id);
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    return NextResponse.json({ product });
  }

  await connectToDatabase();
  const product = await ProductModel.findById(id).populate("brand").populate("category").lean();
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ product: toProductDTO(product) });
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isProductSlugTaken(parsed.data.slug, id)) {
      return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
    }
    const updated = demoStore.updateProduct(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();

  const duplicateSlug = await ProductModel.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
  if (duplicateSlug) {
    return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
  }

  const updated = await ProductModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

const QUICK_TOGGLE_FIELDS = ["isPublished", "isFeatured", "isPopular", "isBestDeal"] as const;

/** Lightweight partial update used by the admin table's inline toggle switches. */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const update: Record<string, boolean> = {};
  for (const field of QUICK_TOGGLE_FIELDS) {
    if (typeof body[field] === "boolean") update[field] = body[field];
  }
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const updated = demoStore.quickToggleProduct(id, update);
    if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const updated = await ProductModel.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
  if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteProduct(id);
    if (!existed) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const product = await ProductModel.findByIdAndDelete(id).lean();
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  await Promise.allSettled(
    (product.images ?? []).map((img: { publicId?: string }) =>
      img.publicId ? deleteImageFromCloudinary(img.publicId) : Promise.resolve()
    )
  );

  return NextResponse.json({ success: true });
}
