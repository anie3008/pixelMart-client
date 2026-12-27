import type { PublicProduct } from "@/types/product";

export interface FeaturedCreator {
  id: string;
  name: string;
  image: string | null;
  storeName: string;
  publishedProductCount: number;
}

export interface CustomerReview {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  productId: string;
  productName: string;
  productSlug: string;
  createdAt: string;
}

export interface HomeMarketplaceData {
  featuredProducts: PublicProduct[];
  trendingProducts: PublicProduct[];
  featuredCreators: FeaturedCreator[];
  recentProducts: PublicProduct[];
  customerReviews: CustomerReview[];
}
