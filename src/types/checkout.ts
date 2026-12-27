export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";

export interface CheckoutOrderItem {
  id: string;
  orderId: string;
  productId: string;
  sellerId: string;
  productTitleSnapshot: string;
  priceSnapshot: number;
  platformFeeSnapshot: number;
  sellerEarningsSnapshot: number;
  createdAt: string;
}

export interface CheckoutOrder {
  id: string;
  buyerId: string;
  totalAmount: number;
  currency: "BDT";
  status: OrderStatus;
  stripeSessionId?: string;
  createdAt: string;
  updatedAt: string;
  items: CheckoutOrderItem[];
}

export interface CheckoutSession {
  orderId: string;
  paymentId: string;
  stripeSessionId: string;
  checkoutUrl: string;
}
