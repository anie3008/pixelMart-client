import { apiRequest, apiRequestBlob } from "@/lib/api";
import type { PurchaseOrder, PurchasesMeta } from "@/types/purchase";

export type PurchasesListResult = {
  data: PurchaseOrder[];
  meta: PurchasesMeta;
};

const DEFAULT_META: PurchasesMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export async function listMyPurchases(page = 1): Promise<PurchasesListResult> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(DEFAULT_META.limit),
  });
  const result = await apiRequest<PurchaseOrder[]>(
    `/api/v1/orders/my-purchases?${params.toString()}`,
  );
  const meta = (result.meta as PurchasesMeta | undefined) ?? DEFAULT_META;

  return { data: result.data, meta };
}

export function downloadPurchasedFile(productId: string, fileIndex: number) {
  return apiRequestBlob(
    `/api/v1/downloads/products/${encodeURIComponent(productId)}/files/${fileIndex}`,
  );
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
