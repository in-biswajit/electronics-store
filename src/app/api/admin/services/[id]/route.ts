import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceModel from "@/models/Service";
import { serviceSchema } from "@/lib/validations";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { getServiceById } from "@/lib/data/services";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const service = await getServiceById(id);
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  return NextResponse.json({ service });
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isServiceSlugTaken(parsed.data.slug, id)) {
      return NextResponse.json({ error: "A service with this slug already exists" }, { status: 409 });
    }
    const updated = demoStore.updateService(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const duplicate = await ServiceModel.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
  if (duplicate) {
    return NextResponse.json({ error: "A service with this slug already exists" }, { status: 409 });
  }

  const updated = await ServiceModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteService(id);
    if (!existed) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const service = await ServiceModel.findByIdAndDelete(id).lean();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  if (service.image?.publicId) await deleteImageFromCloudinary(service.image.publicId);

  return NextResponse.json({ success: true });
}
