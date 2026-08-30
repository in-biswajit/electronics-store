import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceRequestModel from "@/models/ServiceRequest";
import ServiceModel from "@/models/Service";
import { getNextSequence } from "@/models/Counter";
import { serviceRequestSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

// Simple in-memory rate limit per IP: max 5 service requests per 10 minutes.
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
      { error: "Too many requests submitted. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = serviceRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request data" }, { status: 400 });
  }

  // Honeypot: a hidden field real customers never see or fill in. Silently "succeed" so bots
  // don't learn their submission was rejected, without actually creating a request.
  if (parsed.data.website) {
    return NextResponse.json({ success: true, requestId: "SR-00000" }, { status: 201 });
  }

  const { serviceId, ...rest } = parsed.data;
  delete rest.website;

  if (!isDbConfigured) {
    const request_ = demoStore.createServiceRequest(parsed.data);
    return NextResponse.json({ success: true, requestId: request_.requestId }, { status: 201 });
  }

  await connectToDatabase();

  const service = await ServiceModel.findById(serviceId).populate("category", "name").lean();
  const seq = await getNextSequence("serviceRequest");
  const requestId = `SR-${seq}`;

  await ServiceRequestModel.create({
    ...rest,
    requestId,
    service: service?._id ?? null,
    serviceName: service?.name ?? "",
    serviceCategory: service?.category?._id ?? null,
    serviceCategoryName: service?.category?.name ?? "",
  });

  return NextResponse.json({ success: true, requestId }, { status: 201 });
}
