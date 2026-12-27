"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import {
  fileTypeLabel,
  formatDate,
  formatFileSize,
  formatPrice,
  getErrorMessage,
} from "@/lib/utils";
import { Pagination } from "@/features/products/Pagination";
import {
  downloadPurchasedFile,
  listMyPurchases,
  triggerBlobDownload,
} from "@/features/purchases/purchaseApi";
import type {
  PurchaseFile,
  PurchaseItem,
  PurchaseOrder,
  PurchasesMeta,
} from "@/types/purchase";

const DEFAULT_META: PurchasesMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

function fileKey(item: PurchaseItem, file: PurchaseFile): string {
  return `${item.productId}:${file.fileIndex}`;
}

function PurchaseThumb({
  thumbnailUrl,
  title,
}: {
  thumbnailUrl: string | null;
  title: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(thumbnailUrl) && !imageFailed;

  return (
    <div className="cart-item-thumb">
      {showImage ? (
        <Image
          src={thumbnailUrl!}
          alt={title}
          fill
          sizes="88px"
          className="cart-item-image"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="cart-item-thumb-fallback" aria-hidden="true">
          PixelMart
        </span>
      )}
    </div>
  );
}

export function MyPurchases() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [meta, setMeta] = useState<PurchasesMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [completedKeys, setCompletedKeys] = useState<Record<string, boolean>>({});
  const inFlightRef = useRef<Set<string>>(new Set());

  const loadPurchases = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const result = await listMyPurchases(page);
      setOrders(result.data);
      setMeta(result.meta);
      setFileErrors({});
      setCompletedKeys({});
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(getErrorMessage(error, "Could not load your purchases."));
    } finally {
      setIsLoading(false);
    }
  }, [page, router]);

  useEffect(() => {
    void loadPurchases();
  }, [loadPurchases]);

  const handleDownload = async (item: PurchaseItem, file: PurchaseFile) => {
    const key = fileKey(item, file);
    if (inFlightRef.current.has(key)) return;

    inFlightRef.current.add(key);
    setPendingKeys((current) => new Set(current).add(key));
    setFileErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setCompletedKeys((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });

    try {
      const { blob, filename } = await downloadPurchasedFile(
        item.productId,
        file.fileIndex,
      );
      triggerBlobDownload(blob, filename || file.name);
      setCompletedKeys((current) => ({ ...current, [key]: true }));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setFileErrors((current) => ({
        ...current,
        [key]: getErrorMessage(error, "Could not download this file. Please try again."),
      }));
    } finally {
      inFlightRef.current.delete(key);
      setPendingKeys((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Purchases</p>
        <h1 className="page-title">My Purchases</h1>
        <p className="page-subtitle">
          Access downloadable files from your paid orders. Downloads are
          authorized by the server for your account.
        </p>
      </div>

      {isLoading ? (
        <div className="surface loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading your purchases...
        </div>
      ) : loadError ? (
        <div className="surface">
          <div className="form-feedback form-feedback-error" role="alert">
            {loadError}
          </div>
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => void loadPurchases()}
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="surface empty-state">
          <p className="empty-state-title">No purchases yet</p>
          <p className="field-hint">
            Once you complete a purchase, your downloadable files will appear
            here.
          </p>
          <Link href="/products" className="button-secondary surface-action">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <div className="purchase-orders">
            {orders.map((order) => (
              <section
                key={order.orderId}
                className="surface purchase-order"
                aria-labelledby={`order-${order.orderId}`}
              >
                <div className="surface-header">
                  <div>
                    <h2 className="surface-title" id={`order-${order.orderId}`}>
                      Purchased {formatDate(order.purchasedAt)}
                    </h2>
                    <p className="field-hint">
                      {order.items.length === 1
                        ? "1 item"
                        : `${order.items.length} items`}{" "}
                      · Total{" "}
                      <span className="tabular-nums">
                        {formatPrice(order.totalAmount, order.currency)}
                      </span>
                    </p>
                  </div>
                </div>

                <ul className="cart-list">
                  {order.items.map((item) => {
                    const fileType = (file: PurchaseFile) => {
                      const label = fileTypeLabel(file.mimeType, file.name);
                      return file.mimeType ? `${label} · ${file.mimeType}` : label;
                    };

                    return (
                      <li key={item.orderItemId} className="cart-item purchase-item">
                        <PurchaseThumb
                          thumbnailUrl={item.thumbnailUrl}
                          title={item.title}
                        />

                        <div className="cart-item-info">
                          {item.slug ? (
                            <Link
                              href={`/products/${encodeURIComponent(item.slug)}`}
                              className="cart-item-title"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <span className="cart-item-title cart-item-title-muted">
                              {item.title}
                            </span>
                          )}

                          <div className="cart-item-meta">
                            <span className="field-hint">
                              Purchased {formatDate(item.purchasedAt)}
                            </span>
                            {!item.productAvailable ? (
                              <span className="status-badge status-badge-unavailable">
                                Product no longer available
                              </span>
                            ) : null}
                          </div>

                          {item.files.length === 0 ? (
                            <p className="field-hint">
                              No downloadable files available for this product.
                            </p>
                          ) : (
                            <ul className="purchase-files">
                              {item.files.map((file) => {
                                const key = fileKey(item, file);
                                const isPending = pendingKeys.has(key);
                                const error = fileErrors[key];

                                return (
                                  <li key={key} className="purchase-file-row">
                                    <div className="purchase-file-info">
                                      <span className="table-primary">
                                        {file.name}
                                      </span>
                                      <span className="field-hint">
                                        <span className="tabular-nums">
                                          {formatFileSize(file.size)}
                                        </span>{" "}
                                        · {fileType(file)}
                                      </span>
                                      {error ? (
                                        <span className="field-error" role="alert">
                                          {error}
                                        </span>
                                      ) : null}
                                      {completedKeys[key] && !error ? (
                                        <span
                                          className="field-hint"
                                          role="status"
                                          aria-live="polite"
                                        >
                                          Download started
                                        </span>
                                      ) : null}
                                    </div>
                                    <button
                                      type="button"
                                      className="button-secondary purchase-download"
                                      onClick={() => void handleDownload(item, file)}
                                      disabled={isPending}
                                    >
                                      {isPending ? "Preparing..." : "Download"}
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </main>
  );
}
