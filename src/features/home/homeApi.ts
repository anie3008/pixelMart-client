import { apiRequest } from "@/lib/api";
import type { HomeMarketplaceData } from "@/types/home";

const EMPTY_HOME_DATA: HomeMarketplaceData = {
  featuredProducts: [],
  trendingProducts: [],
  featuredCreators: [],
  recentProducts: [],
  customerReviews: [],
};

export async function getHomeMarketplaceData(): Promise<{
  data: HomeMarketplaceData;
  error: string;
}> {
  try {
    const { data } = await apiRequest<HomeMarketplaceData>("/api/v1/home");
    return { data: data ?? EMPTY_HOME_DATA, error: "" };
  } catch {
    return {
      data: EMPTY_HOME_DATA,
      error: "Some marketplace sections are temporarily unavailable. Please try again later.",
    };
  }
}
