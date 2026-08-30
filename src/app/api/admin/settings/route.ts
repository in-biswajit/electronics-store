import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import StoreSettingsModel from "@/models/StoreSettings";
import { toStoreSettingsDTO } from "@/lib/serializers";
import { storeSettingsSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isDbConfigured) {
    return NextResponse.json({ settings: demoStore.getSettings() });
  }

  await connectToDatabase();
  let settings = await StoreSettingsModel.findOne().lean();
  if (!settings) {
    const created = await StoreSettingsModel.create({});
    settings = created.toObject();
  }

  return NextResponse.json({ settings: toStoreSettingsDTO(settings) });
}

export async function PUT(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = storeSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    demoStore.updateSettings(parsed.data);
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const existing = await StoreSettingsModel.findOne();
  if (existing) {
    existing.set(parsed.data);
    await existing.save();
  } else {
    await StoreSettingsModel.create(parsed.data);
  }

  return NextResponse.json({ success: true });
}
