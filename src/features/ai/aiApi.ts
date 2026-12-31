import { apiRequest } from "@/lib/api";
import type { AiRecommendationsResponse } from "@/types/ai";

export function getAiRecommendations(query: string) {
  return apiRequest<AiRecommendationsResponse>("/api/v1/ai/recommendations", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}
