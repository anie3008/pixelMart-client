export interface PurchaseFile {
  fileIndex: number;
  name: string;
  size: number;
  mimeType: string;
}

export interface PurchaseItem {
  orderItemId: string;
  productId: string;
  title: string;
  slug: string | null;
  thumbnailUrl: string | null;
  purchasedAt: string;
  files: PurchaseFile[];
  productAvailable: boolean;
}

export interface PurchaseOrder {
  orderId: string;
  totalAmount: number;
  currency: "BDT";
  purchasedAt: string;
  items: PurchaseItem[];
}

export interface PurchasesMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
