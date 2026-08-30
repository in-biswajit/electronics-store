import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceCategoryModel from "@/models/ServiceCategory";
import ServiceModel from "@/models/Service";
import { serviceCategorySchema } from "@/lib/validations";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = serviceCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isServiceCategorySlugTaken(parsed.data.slug, id)) {
      return NextResponse.json({ error: "A service category with this slug already exists" }, { status: 409 });
    }
    const updated = demoStore.updateServiceCategory(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Category not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const duplicate = await ServiceCategoryModel.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
  if (duplicate) {
    return NextResponse.json({ error: "A service category with this slug already exists" }, { status: 409 });
  }

  const updated = await ServiceCategoryModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const result = demoStore.deleteServiceCategory(id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();

  const inUse = await ServiceModel.countDocuments({ category: id });
  if (inUse > 0) {
    return NextResponse.json(
      { error: `Cannot delete — ${inUse} service(s) are assigned to this category.` },
      { status: 409 }
    );
  }

  const category = await ServiceCategoryModel.findByIdAndDelete(id).lean();
  if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  if (category.image?.publicId) await deleteImageFromCloudinary(category.image.publicId);

  return NextResponse.json({ success: true });
}
