# Electro Hub — Electronics Store Website

A mobile-first electronics store web app: customers browse products and send price
enquiries via WhatsApp/phone/form (no online payment, cart, or customer accounts).
The store owner manages everything from a built-in admin dashboard.

## Demo Mode (zero setup)

**No database or Cloudinary account required to try it out.** With no `MONGODB_URI` set,
the app automatically runs on an in-memory sample dataset (10 categories, 8 brands, 13
products, 2 banners) and image uploads are inlined instead of pushed to Cloudinary:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and log in at `/admin/login` with **admin@example.com /
admin123** (or whatever `ADMIN_EMAIL`/`ADMIN_PASSWORD` you set in `.env.local`).

Everything works — browsing, search, wishlist, enquiries, and full admin CRUD — but
**demo-mode data lives only in server memory and resets on restart.** To persist data,
add a real `MONGODB_URI` (see below) and the app switches to it automatically, no code
changes needed.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons
- **Backend:** Next.js Route Handlers (API routes)
- **Database:** MongoDB via Mongoose
- **Auth:** Custom JWT session cookie (admin only, bcrypt-hashed passwords)
- **Images:** Cloudinary

## 1. Prerequisites

- Node.js 20+
- For persistent data (recommended before real use): a MongoDB connection string (a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works well) and a
  [Cloudinary](https://cloudinary.com) account (free tier is enough) for images. Neither is
  required to run the app in demo mode — see above.

## 2. Setup

```bash
npm install
cp .env.local.example .env.local
```

Fill in `.env.local` (or leave `MONGODB_URI` blank to stay in demo mode):

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Random secret for signing admin session tokens — generate with `openssl rand -base64 48` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (used for SEO/Open Graph/sitemap) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used **once** by the seed script to create the first admin account |

## 3. Seed sample data (DB mode only — skip this in demo mode)

Creates the admin account, 10 categories, 8 brands, ~13 sample products, default store
settings and two homepage banners:

```bash
npm run seed
```

Log in to `/admin/login` with the `ADMIN_EMAIL`/`ADMIN_PASSWORD` you set, then change the
password by creating a new admin user directly in the database if needed (there is
intentionally no self-service "change password" UI in V1 — update the `User` document's
`passwordHash` via a script using `hashPassword()` from `src/lib/auth.ts` if you need to
rotate it).

## 4. Run

```bash
npm run dev       # http://localhost:3000
npm run build     # production build
npm run start     # serve the production build
npm run lint      # ESLint
```

## Project Structure

```
src/
  app/
    (site)/          customer-facing pages (home, products, product/[slug], category/[slug], wishlist, contact...)
    admin/            admin login + protected dashboard (products, categories, brands, banners, enquiries, settings)
    api/              route handlers (public: enquiries, search; admin: full CRUD + auth + upload)
    sitemap.ts, robots.ts
  components/         customer UI components
  components/admin/   admin dashboard UI components
  components/ui/      shadcn/ui primitives
  context/            WishlistProvider (localStorage), StoreSettingsProvider
  lib/                mongodb.ts, cloudinary.ts, auth.ts, whatsapp.ts, validations.ts (zod), data/ (query layer)
  models/             Mongoose schemas: User, Product, Category, Brand, Enquiry, Banner, StoreSettings
  types/              shared DTO types passed from server to client
scripts/seed.ts       sample-data seed script
```

## Notes on Architecture

- **No online payment/cart/checkout/customer accounts** — by design. The customer flow is
  Browse → Product Details → "Get Best Price" → Enquiry form → WhatsApp/Call.
- **Wishlist** is client-side only (`localStorage`), no login required.
- **Rendering:** every page reads live data from MongoDB and renders per-request
  (`export const dynamic = "force-dynamic"` in the root layout) so admin changes (new
  products, price updates, banner changes, store settings) appear on the storefront
  immediately without a redeploy.
- **Images:** the admin never talks to Cloudinary directly — uploads go through
  `/api/admin/upload`, which uses the server-side Cloudinary SDK, so the API secret never
  reaches the browser.
- **WhatsApp/Call numbers** are not hardcoded — they come from Store Settings
  (`/admin/settings`) and are read everywhere via `useStoreSettings()`.
- **Demo/DB mode switch:** `src/lib/db-mode.ts` exports `isDbConfigured`, which every
  function in `src/lib/data/*.ts` and every admin API route checks first. When false, reads
  and writes go to `src/lib/demo-store.ts` (an in-memory store seeded from
  `src/lib/demo-data.ts`) instead of MongoDB — same DTOs in and out either way, so
  components never know which mode is active. Cloudinary has the equivalent
  `isCloudinaryConfigured` switch in the same file.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket and import it in Vercel.
2. Add the environment variables from `.env.local` in the Vercel project settings
   (`ADMIN_*` variables are only needed if you run `npm run seed` against production data —
   typically you'd seed once from your local machine pointed at the production `MONGODB_URI`).
3. Deploy. No build-time database access is required — every page is server-rendered on
   request, so the build succeeds even before your database/Cloudinary credentials are wired
   up in Vercel.

**Set a real `MONGODB_URI` before deploying to Vercel.** Demo mode's in-memory store lives
inside one Node process; Vercel runs your app as serverless functions that don't share
memory and can restart between requests, so demo mode there would behave inconsistently
(admin changes may or may not "stick" from one request to the next). Demo mode is meant
for trying the app locally, not for a real deployment.
