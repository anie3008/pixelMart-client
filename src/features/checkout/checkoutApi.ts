import { apiRequest } from "@/lib/api";
import type { CheckoutOrder, CheckoutSession } from "@/types/checkout";

export function createCheckoutOrder() {
  return apiRequest<CheckoutOrder>("/api/v1/checkout", {
    method: "POST",
  });
}

export function createCheckoutSession(orderId: string) {
  return apiRequest<CheckoutSession>("/api/v1/checkout/session", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}
