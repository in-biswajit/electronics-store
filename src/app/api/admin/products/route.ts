import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import { toProductDTO } from "@/lib/serializers";
import { productSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const search = request.nextUrl.searchParams.get("search")?.trim().toLowerCase();

  if (!isDbConfigured) {
    let products = demoStore.listAllProductsForAdmin();
    if (search) {
      products = products.filter((p) => p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search));
    }
    return NextResponse.json({ products });
  }

  await connectToDatabase();

  const query: Record<string, unknown> = {};
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ name: regex }, { sku: regex }];
  }

  const products = await ProductModel.find(query)
    .populate("brand")
    .populate("category")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ products: products.map(toProductDTO) });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isProductSlugTaken(parsed.data.slug)) {
      return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
    }
    const product = demoStore.createProduct(parsed.data);
    return NextResponse.json({ id: product._id }, { status: 201 });
  }

  await connectToDatabase();

  const existingSlug = await ProductModel.findOne({ slug: parsed.data.slug }).lean();
  if (existingSlug) {
    return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
  }

  const product = await ProductModel.create(parsed.data);
  return NextResponse.json({ id: String(product._id) }, { status: 201 });
}
