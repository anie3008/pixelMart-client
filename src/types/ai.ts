import type { PublicProduct } from "@/types/product";

export interface AiRecommendation {
  productId: string;
  reason: string;
  product: PublicProduct;
}

export interface AiRecommendationsResponse {
  recommendations: AiRecommendation[];
}
