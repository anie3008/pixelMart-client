import { apiRequest } from "@/lib/api";
import type { Category } from "@/types/category";
import type { ProductQuery, ProductsMeta, PublicProduct } from "@/types/product";

export type ProductsListResult = {
  data: PublicProduct[];
  meta: ProductsMeta;
};

const DEFAULT_META: ProductsMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
};

export async function listPublicProducts(
  query: ProductQuery,
): Promise<ProductsListResult> {
  const params = new URLSearchParams();

  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.minPrice) params.set("minPrice", query.minPrice);
  if (query.maxPrice) params.set("maxPrice", query.maxPrice);
  if (query.fileType) params.set("fileType", query.fileType);
  if (query.sort) params.set("sort", query.sort);
  if (query.page) params.set("page", query.page);
  if (query.limit) params.set("limit", query.limit);

  const qs = params.toString();
  const path = `/api/v1/products${qs ? `?${qs}` : ""}`;
  const result = await apiRequest<PublicProduct[]>(path);
  const meta = (result.meta as ProductsMeta | undefined) ?? DEFAULT_META;

  return { data: result.data, meta };
}

export function getPublicProductBySlug(slug: string) {
  return apiRequest<PublicProduct>(`/api/v1/products/${encodeURIComponent(slug)}`);
}

export function listPublicCategories() {
  return apiRequest<Category[]>("/api/v1/categories");
}
