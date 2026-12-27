import { apiRequest } from "@/lib/api";
import type { SellerProduct } from "@/types/sellerProduct";

export function listMyProducts() {
  return apiRequest<SellerProduct[]>("/api/v1/seller/products");
}

export function getMyProduct(id: string) {
  return apiRequest<SellerProduct>(`/api/v1/seller/products/${encodeURIComponent(id)}`);
}

export function createMyProduct(formData: FormData) {
  return apiRequest<SellerProduct>("/api/v1/seller/products", {
    method: "POST",
    body: formData,
  });
}

export function updateMyProduct(id: string, formData: FormData) {
  return apiRequest<SellerProduct>(`/api/v1/seller/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: formData,
  });
}

export function deleteMyProduct(id: string) {
  return apiRequest<void>(`/api/v1/seller/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
