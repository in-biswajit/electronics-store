import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { getAllServicesForAdmin } from "@/lib/data/services";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceModel from "@/models/Service";
import { serviceSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const services = await getAllServicesForAdmin();
  return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    if (demoStore.isServiceSlugTaken(parsed.data.slug)) {
      return NextResponse.json({ error: "A service with this slug already exists" }, { status: 409 });
    }
    const service = demoStore.createService(parsed.data);
    return NextResponse.json({ id: service._id }, { status: 201 });
  }

  await connectToDatabase();
  const existing = await ServiceModel.findOne({ slug: parsed.data.slug }).lean();
  if (existing) {
    return NextResponse.json({ error: "A service with this slug already exists" }, { status: 409 });
  }

  const service = await ServiceModel.create(parsed.data);
  return NextResponse.json({ id: String(service._id) }, { status: 201 });
}
