import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import CategoryModel from "@/models/Category";
import { toCategoryDTO } from "@/lib/serializers";
import { categorySchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isDbConfigured) {
    return NextResponse.json({ categories: demoStore.listAllCategories() });
  }

  await connectToDatabase();
  const categories = await CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  return NextResponse.json({ categories: categories.map((c) => toCategoryDTO(c)) });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isCategorySlugTaken(parsed.data.slug)) {
      return NextResponse.json({ error: "A category with this slug already exists" }, { status: 409 });
    }
    const category = demoStore.createCategory(parsed.data);
    return NextResponse.json({ id: category._id }, { status: 201 });
  }

  await connectToDatabase();
  const existing = await CategoryModel.findOne({ slug: parsed.data.slug }).lean();
  if (existing) {
    return NextResponse.json({ error: "A category with this slug already exists" }, { status: 409 });
  }

  const category = await CategoryModel.create(parsed.data);
  return NextResponse.json({ id: String(category._id) }, { status: 201 });
}
