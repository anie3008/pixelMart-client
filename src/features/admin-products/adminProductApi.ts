import { apiRequest } from "@/lib/api";
import { listPublicCategories } from "@/features/products/productApi";
import { listSellerApplications } from "@/features/seller-applications/sellerApplicationApi";
import type { ProductStatus, SellerProduct } from "@/types/sellerProduct";

export type AdminProductLookups = {
  storeNames: Map<string, string>;
  contactInfos: Map<string, string>;
  categoryNames: Map<string, string>;
};

export const EMPTY_ADMIN_PRODUCT_LOOKUPS: AdminProductLookups = {
  storeNames: new Map(),
  contactInfos: new Map(),
  categoryNames: new Map(),
};

export function listAdminProducts(status: ProductStatus) {
  return apiRequest<SellerProduct[]>(
    `/api/v1/admin/products?status=${encodeURIComponent(status)}`,
  );
}

export function getAdminProduct(id: string) {
  return apiRequest<SellerProduct>(`/api/v1/admin/products/${encodeURIComponent(id)}`);
}

export function approveAdminProduct(id: string) {
  return apiRequest<SellerProduct>(
    `/api/v1/admin/products/${encodeURIComponent(id)}/approve`,
    { method: "PATCH" },
  );
}

export function rejectAdminProduct(id: string, rejectionReason?: string) {
  return apiRequest<SellerProduct>(
    `/api/v1/admin/products/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify(rejectionReason ? { rejectionReason } : {}),
    },
  );
}

export async function getAdminProductLookups(): Promise<AdminProductLookups> {
  const [applicationsResult, categoriesResult] = await Promise.all([
    listSellerApplications("all").catch(() => null),
    listPublicCategories().catch(() => null),
  ]);

  const storeNames = new Map<string, string>();
  const contactInfos = new Map<string, string>();
  for (const application of applicationsResult?.data ?? []) {
    if (application.status === "approved" || !storeNames.has(application.userId)) {
      storeNames.set(application.userId, application.storeName);
      contactInfos.set(application.userId, application.contactInfo);
    }
  }

  const categoryNames = new Map(
    (categoriesResult?.data ?? []).map((category) => [category.id, category.name]),
  );

  return { storeNames, contactInfos, categoryNames };
}

export function resolveSellerLabel(
  sellerId: string,
  lookups: AdminProductLookups,
): string {
  return lookups.storeNames.get(sellerId) ?? "Seller unavailable";
}
