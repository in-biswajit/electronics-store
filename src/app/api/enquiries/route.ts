import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import EnquiryModel from "@/models/Enquiry";
import ProductModel from "@/models/Product";
import { enquirySchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

// Simple in-memory rate limit per IP: max 5 enquiries per 10 minutes.
// Resets on server restart — acceptable for a single-instance local-store site.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const submissionLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (submissionLog.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  submissionLog.set(ip, timestamps);
  return timestamps.length > RATE_LIMIT_MAX;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many enquiries submitted. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    demoStore.createEnquiry(parsed.data);
    return NextResponse.json({ success: true }, { status: 201 });
  }

  await connectToDatabase();

  const { productId, productName, ...rest } = parsed.data;
  let resolvedProductName = productName || "";

  if (productId) {
    const product = await ProductModel.findById(productId).select("name").lean();
    if (product) resolvedProductName = product.name;
  }

  await EnquiryModel.create({
    ...rest,
    product: productId || null,
    productName: resolvedProductName,
  });

  return NextResponse.json({ success: true }, { status: 201 });
}
