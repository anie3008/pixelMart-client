import { apiRequest } from "@/lib/api";
import type { Cart } from "@/types/cart";

export function getCart() {
  return apiRequest<Cart>("/api/v1/cart");
}

export function addCartItem(productId: string) {
  return apiRequest<Cart>("/api/v1/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export function removeCartItem(productId: string) {
  return apiRequest<Cart>(`/api/v1/cart/items/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

export function clearCart() {
  return apiRequest<Cart>("/api/v1/cart", { method: "DELETE" });
}
