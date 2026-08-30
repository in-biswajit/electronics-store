import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import BannerModel from "@/models/Banner";
import { toBannerDTO } from "@/lib/serializers";
import { bannerSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isDbConfigured) {
    return NextResponse.json({ banners: demoStore.listAllBanners() });
  }

  await connectToDatabase();
  const banners = await BannerModel.find().sort({ displayOrder: 1 }).lean();
  return NextResponse.json({ banners: banners.map(toBannerDTO) });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const banner = demoStore.createBanner(parsed.data);
    return NextResponse.json({ id: banner._id }, { status: 201 });
  }

  await connectToDatabase();
  const banner = await BannerModel.create(parsed.data);
  return NextResponse.json({ id: String(banner._id) }, { status: 201 });
}
