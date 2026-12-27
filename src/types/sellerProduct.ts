import type { ProductFile, ProductImage } from "@/types/product";

export type ProductStatus = "pending" | "approved" | "rejected";

export interface SellerProduct {
  id: string;
  sellerId: string;
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  tags: string[];
  price: number;
  discountPrice?: number;
  currency: "BDT";
  thumbnail: ProductImage;
  previewImages: ProductImage[];
  files: ProductFile[];
  status: ProductStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}
