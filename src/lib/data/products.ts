import { connectToDatabase } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import CategoryModel from "@/models/Category";
import BrandModel from "@/models/Brand";
import { toProductDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { ProductDTO, SortOption, StockStatus } from "@/types";
import type { Product } from "@/models/Product";
import type { QueryFilter } from "mongoose";

// Built up dynamically from optional filters, so a loose record is more practical here
// than fighting Mongoose's strict QueryFilter<T> generic for every branch below.
type MongoFilter = Record<string, unknown>;

export type ProductListParams = {
  categorySlug?: string;
  brandSlugs?: string[];
  minPrice?: number;
  maxPrice?: number;
  availability?: StockStatus[];
  search?: string;
  sort?: SortOption;
  page?: number;
  limit?: number;
};

export type ProductListResult = {
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
};

const DEFAULT_LIMIT = 12;

function sortToMongo(sort?: SortOption): Record<string, 1 | -1> {
  switch (sort) {
    case "newest":
      return { createdAt: -1 };
    case "price_low":
      return { price: 1 };
    case "price_high":
      return { price: -1 };
    case "discount":
      return { discountPercent: -1 };
    case "featured":
    default:
      return { isFeatured: -1, createdAt: -1 };
  }
}

export async function getProducts(params: ProductListParams): Promise<ProductListResult> {
  if (!isDbConfigured) return demoStore.listProducts(params);

  await connectToDatabase();

  const query: MongoFilter = { isPublished: true };

  if (params.categorySlug) {
    const category = await CategoryModel.findOne({ slug: params.categorySlug }).lean();
    if (!category) return { products: [], total: 0, page: 1, totalPages: 0 };
    query.category = category._id;
  }

  if (params.brandSlugs && params.brandSlugs.length > 0) {
    const brands = await BrandModel.find({ slug: { $in: params.brandSlugs } }).lean();
    query.brand = { $in: brands.map((b) => b._id) };
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (params.minPrice !== undefined) priceRange.$gte = params.minPrice;
    if (params.maxPrice !== undefined) priceRange.$lte = params.maxPrice;
    query.price = priceRange;
  }

  if (params.availability && params.availability.length > 0) {
    query.stockStatus = { $in: params.availability };
  }

  if (params.search && params.search.trim()) {
    const term = params.search.trim();
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const [matchingBrands, matchingCategories] = await Promise.all([
      BrandModel.find({ name: regex }).select("_id").lean(),
      CategoryModel.find({ name: regex }).select("_id").lean(),
    ]);
    const orClauses: MongoFilter[] = [{ name: regex }, { sku: regex }];
    if (matchingBrands.length) orClauses.push({ brand: { $in: matchingBrands.map((b) => b._id) } });
    if (matchingCategories.length)
      orClauses.push({ category: { $in: matchingCategories.map((c) => c._id) } });
    query.$or = orClauses;
  }

  const page = Math.max(1, params.page ?? 1);
  const limit = params.limit ?? DEFAULT_LIMIT;
  const mongoFilter = query as QueryFilter<Product>;

  const [products, total] = await Promise.all([
    ProductModel.find(mongoFilter)
      .populate("brand")
      .populate("category")
      .sort(sortToMongo(params.sort))
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(mongoFilter),
  ]);

  return {
    products: products.map(toProductDTO),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAllProductsForAdmin(): Promise<ProductDTO[]> {
  if (!isDbConfigured) return demoStore.listAllProductsForAdmin();

  await connectToDatabase();
  const products = await ProductModel.find({})
    .populate("brand")
    .populate("category")
    .sort({ createdAt: -1 })
    .lean();
  return products.map(toProductDTO);
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  if (!isDbConfigured) return demoStore.getProductBySlug(slug);

  await connectToDatabase();
  const product = await ProductModel.findOne({ slug, isPublished: true })
    .populate("brand")
    .populate("category")
    .lean();
  if (!product) return null;
  return toProductDTO(product);
}

export async function getProductById(id: string): Promise<ProductDTO | null> {
  if (!isDbConfigured) return demoStore.getProductById(id);

  await connectToDatabase();
  const product = await ProductModel.findById(id).populate("brand").populate("category").lean();
  if (!product) return null;
  return toProductDTO(product);
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  if (!isDbConfigured) return demoStore.getFeaturedProducts(limit);

  await connectToDatabase();
  const products = await ProductModel.find({ isPublished: true, isFeatured: true })
    .populate("brand")
    .populate("category")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return products.map(toProductDTO);
}

export async function getBestDealProducts(limit = 8): Promise<ProductDTO[]> {
  if (!isDbConfigured) return demoStore.getBestDealProducts(limit);

  await connectToDatabase();
  const products = await ProductModel.find({ isPublished: true, isBestDeal: true })
    .populate("brand")
    .populate("category")
    .sort({ discountPercent: -1 })
    .limit(limit)
    .lean();
  return products.map(toProductDTO);
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  if (!isDbConfigured) return demoStore.getRelatedProducts(product, limit);

  await connectToDatabase();
  if (!product.category) return [];
  const products = await ProductModel.find({
    isPublished: true,
    category: product.category._id,
    _id: { $ne: product._id },
  })
    .populate("brand")
    .populate("category")
    .limit(limit)
    .lean();
  return products.map(toProductDTO);
}

export async function getSearchSuggestions(term: string, limit = 8): Promise<ProductDTO[]> {
  if (!isDbConfigured) return demoStore.getSearchSuggestions(term, limit);

  await connectToDatabase();
  const regex = new RegExp(term.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const products = await ProductModel.find({
    isPublished: true,
    $or: [{ name: regex }, { sku: regex }],
  })
    .populate("brand")
    .populate("category")
    .limit(limit)
    .lean();
  return products.map(toProductDTO);
}
