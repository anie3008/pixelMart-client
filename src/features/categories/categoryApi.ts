import { apiRequest } from "@/lib/api";
import type { Category } from "@/types/category";

export function listCategories() {
  return apiRequest<Category[]>("/api/v1/categories");
}

export function getCategoryById(id: string) {
  return apiRequest<Category>(`/api/v1/categories/${encodeURIComponent(id)}`);
}

export function createCategory(input: { name: string; slug?: string }) {
  return apiRequest<Category>("/api/v1/admin/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateCategory(id: string, input: { name: string; slug: string }) {
  return apiRequest<Category>(
    `/api/v1/admin/categories/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export function deleteCategory(id: string) {
  return apiRequest<null>(`/api/v1/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
