import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import BannerModel from "@/models/Banner";
import { bannerSchema } from "@/lib/validations";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const updated = demoStore.updateBanner(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const updated = await BannerModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Banner not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteBanner(id);
    if (!existed) return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const banner = await BannerModel.findByIdAndDelete(id).lean();
  if (!banner) return NextResponse.json({ error: "Banner not found" }, { status: 404 });

  if (banner.image?.publicId) await deleteImageFromCloudinary(banner.image.publicId);

  return NextResponse.json({ success: true });
}
