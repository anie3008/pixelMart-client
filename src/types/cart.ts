export interface CartProductSummary {
  id: string;
  title: string;
  slug: string;
  thumbnail: { url: string; name: string };
  price: number;
  discountPrice?: number;
  currency: "BDT";
  category: { id: string; name: string; slug: string } | null;
  seller: { storeName: string } | null;
  isAvailable: boolean;
}

export interface CartItem {
  productId: string;
  addedAt: string;
  product: CartProductSummary | null;
}

export interface Cart {
  id: string | null;
  buyerId: string;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}
