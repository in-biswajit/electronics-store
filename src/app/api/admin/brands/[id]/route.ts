import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import BrandModel from "@/models/Brand";
import ProductModel from "@/models/Product";
import { brandSchema } from "@/lib/validations";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isBrandSlugTaken(parsed.data.slug, id)) {
      return NextResponse.json({ error: "A brand with this slug already exists" }, { status: 409 });
    }
    const updated = demoStore.updateBrand(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const duplicate = await BrandModel.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
  if (duplicate) {
    return NextResponse.json({ error: "A brand with this slug already exists" }, { status: 409 });
  }

  const updated = await BrandModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const result = demoStore.deleteBrand(id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();

  const inUse = await ProductModel.countDocuments({ brand: id });
  if (inUse > 0) {
    return NextResponse.json(
      { error: `Cannot delete — ${inUse} product(s) are assigned to this brand.` },
      { status: 409 }
    );
  }

  const brand = await BrandModel.findByIdAndDelete(id).lean();
  if (!brand) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

  if (brand.logo?.publicId) await deleteImageFromCloudinary(brand.logo.publicId);

  return NextResponse.json({ success: true });
}
