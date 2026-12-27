import { apiRequest } from "@/lib/api";
import type {
  SellerApplication,
  SellerApplicationFilter,
  SubmitSellerApplicationInput,
} from "@/types/sellerApplication";

export function getMySellerApplication() {
  return apiRequest<SellerApplication>("/api/v1/seller-applications/me");
}

export function submitSellerApplication(input: SubmitSellerApplicationInput) {
  return apiRequest<SellerApplication>("/api/v1/seller-applications", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listSellerApplications(filter: SellerApplicationFilter = "all") {
  const query = filter === "all" ? "" : `?status=${filter}`;
  return apiRequest<SellerApplication[]>(
    `/api/v1/admin/seller-applications${query}`,
  );
}

export function getSellerApplicationById(id: string) {
  return apiRequest<SellerApplication>(
    `/api/v1/admin/seller-applications/${encodeURIComponent(id)}`,
  );
}

export function approveSellerApplication(id: string) {
  return apiRequest<SellerApplication>(
    `/api/v1/admin/seller-applications/${encodeURIComponent(id)}/approve`,
    { method: "PATCH" },
  );
}

export function rejectSellerApplication(id: string, reviewNote?: string) {
  return apiRequest<SellerApplication>(
    `/api/v1/admin/seller-applications/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify(reviewNote ? { reviewNote } : {}),
    },
  );
}
