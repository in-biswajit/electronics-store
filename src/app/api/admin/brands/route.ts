import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import BrandModel from "@/models/Brand";
import { toBrandDTO } from "@/lib/serializers";
import { brandSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isDbConfigured) {
    return NextResponse.json({ brands: demoStore.listAllBrands() });
  }

  await connectToDatabase();
  const brands = await BrandModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  return NextResponse.json({ brands: brands.map((b) => toBrandDTO(b)) });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isBrandSlugTaken(parsed.data.slug)) {
      return NextResponse.json({ error: "A brand with this slug already exists" }, { status: 409 });
    }
    const brand = demoStore.createBrand(parsed.data);
    return NextResponse.json({ id: brand._id }, { status: 201 });
  }

  await connectToDatabase();
  const existing = await BrandModel.findOne({ slug: parsed.data.slug }).lean();
  if (existing) {
    return NextResponse.json({ error: "A brand with this slug already exists" }, { status: 409 });
  }

  const brand = await BrandModel.create(parsed.data);
  return NextResponse.json({ id: String(brand._id) }, { status: 201 });
}
