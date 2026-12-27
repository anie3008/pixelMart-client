export interface ProductImage {
  url: string;
  name: string;
}

export interface ProductFile {
  originalName: string;
  size: number;
  mimeType: string;
}

export interface PublicProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PublicProductSeller {
  storeName: string;
}

export interface PublicProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  currency: "BDT";
  category: PublicProductCategory | null;
  tags: string[];
  thumbnail: ProductImage;
  previewImages: ProductImage[];
  files: ProductFile[];
  seller: PublicProductSeller | null;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsResponse {
  success: true;
  data: PublicProduct[];
  meta: ProductsMeta;
}

export type ProductSort = "latest" | "price_asc" | "price_desc";

export interface ProductQuery {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  fileType?: string;
  sort?: ProductSort;
  page?: string;
  limit?: string;
}
