import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { deleteImageFromCloudinary, uploadImageToCloudinary } from "@/lib/cloudinary";
import { isCloudinaryConfigured } from "@/lib/db-mode";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const folder = (formData?.get("folder") as string) || "misc";

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG, WEBP or AVIF images are allowed" }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Image must be smaller than 5MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (!isCloudinaryConfigured) {
    // No Cloudinary credentials configured — inline the image as a data URI instead
    // of failing, so uploads still work with zero external setup.
    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    return NextResponse.json({ url: dataUrl, publicId: "" }, { status: 201 });
  }

  try {
    const uploaded = await uploadImageToCloudinary(buffer, folder);
    return NextResponse.json(uploaded, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Image upload failed" }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const publicId = body?.publicId;
  if (!publicId || typeof publicId !== "string") {
    // Data-URI images (Cloudinary not configured) have no publicId to clean up — nothing to do.
    return NextResponse.json({ success: true });
  }

  if (!isCloudinaryConfigured) {
    return NextResponse.json({ success: true });
  }

  try {
    await deleteImageFromCloudinary(publicId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete image" }, { status: 502 });
  }
}
