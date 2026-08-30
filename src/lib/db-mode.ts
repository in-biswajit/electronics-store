/**
 * The app runs in two modes, decided purely by whether real credentials are present:
 *
 * - DB mode: MONGODB_URI is set -> everything reads/writes MongoDB via Mongoose (production).
 * - Demo mode: MONGODB_URI is absent -> everything reads/writes an in-memory dataset
 *   (src/lib/demo-store.ts) seeded from src/lib/demo-data.ts, so the app runs with zero setup.
 *   Admin changes in demo mode persist only for the life of the server process.
 *
 * Same split for Cloudinary: without credentials, uploaded images are inlined as data URIs
 * instead of being pushed to Cloudinary.
 */
function looksLikeRealValue(value: string | undefined): boolean {
  // Guards against the .env.local.example placeholder being copied verbatim
  // (e.g. "mongodb+srv://<user>:<password>@<cluster>.mongodb.net/...").
  return Boolean(value?.trim()) && !value!.includes("<") && !value!.includes(">");
}

export const isDbConfigured = looksLikeRealValue(process.env.MONGODB_URI);

export const isCloudinaryConfigured =
  looksLikeRealValue(process.env.CLOUDINARY_CLOUD_NAME) &&
  looksLikeRealValue(process.env.CLOUDINARY_API_KEY) &&
  looksLikeRealValue(process.env.CLOUDINARY_API_SECRET);

// Credentials for the built-in admin account when running without a database.
// Override with ADMIN_EMAIL/ADMIN_PASSWORD/ADMIN_NAME in .env.local if you want different ones.
export const DEMO_ADMIN = {
  name: process.env.ADMIN_NAME || "Store Admin",
  email: (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase(),
  password: process.env.ADMIN_PASSWORD || "admin123",
};
