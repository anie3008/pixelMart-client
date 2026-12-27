"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ApiError } from "@/lib/api";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";
import {
  EMPTY_ADMIN_PRODUCT_LOOKUPS,
  getAdminProductLookups,
  listAdminProducts,
  resolveSellerLabel,
  type AdminProductLookups,
} from "@/features/admin-products/adminProductApi";
import type { ProductStatus, SellerProduct } from "@/types/sellerProduct";

const filters: { value: ProductStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function AdminProductThumb({ product }: { product: SellerProduct }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(product.thumbnail?.url) && !imageFailed;

  return (
    <div className="table-thumb">
      {showImage ? (
        <Image
          src={product.thumbnail.url}
          alt={product.thumbnail.name || product.title}
          fill
          sizes="64px"
          className="table-thumb-image"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="table-thumb-fallback" aria-hidden="true">
          PixelMart
        </span>
      )}
    </div>
  );
}

export function AdminProducts() {
  const router = useRouter();
  const [filter, setFilter] = useState<ProductStatus>("pending");
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [lookups, setLookups] = useState<AdminProductLookups>(
    EMPTY_ADMIN_PRODUCT_LOOKUPS,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminProductLookups()
      .then((result) => {
        if (active) setLookups(result);
      })
      .catch(() => {
        if (active) setLookups(EMPTY_ADMIN_PRODUCT_LOOKUPS);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await listAdminProducts(filter);
      setProducts(data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(getErrorMessage(error, "Could not load products."));
    } finally {
      setIsLoading(false);
    }
  }, [filter, router]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Admin review</p>
        <h1 className="page-title">Product moderation</h1>
        <p className="page-subtitle">
          Review submitted products and approve or reject pending listings.
        </p>
      </div>

      <section className="surface" aria-labelledby="admin-products-heading">
        <div className="surface-header">
          <div>
            <h2 className="surface-title" id="admin-products-heading">
              Products
            </h2>
            {!isLoading && !loadError ? (
              <p className="field-hint">
                {products.length === 1 ? "1 product" : `${products.length} products`}
              </p>
            ) : null}
          </div>
          <div className="filter-bar" role="group" aria-label="Filter products by status">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`filter-chip ${filter === item.value ? "is-active" : ""}`}
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loadError ? (
          <div>
            <div className="form-feedback form-feedback-error" role="alert">
              {loadError}
            </div>
            <button
              type="button"
              className="button-secondary surface-action"
              onClick={() => void loadProducts()}
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Try again"}
            </button>
          </div>
        ) : isLoading ? (
          <div className="loading-block" aria-live="polite">
            <span className="loading-dot" aria-hidden="true" />
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">No {filter} products</p>
            <p className="field-hint">
              Choose another status or check back later for new submissions.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">Products for review</caption>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Seller</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col">
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-row">
                        <AdminProductThumb product={product} />
                        <div className="product-row-info">
                          <span className="table-primary">{product.title}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span title={product.sellerId}>
                        {resolveSellerLabel(product.sellerId, lookups)}
                      </span>
                    </td>
                    <td>{lookups.categoryNames.get(product.categoryId) ?? "Uncategorized"}</td>
                    <td className="tabular-nums">
                      {formatPrice(
                        product.discountPrice ?? product.price,
                        product.currency,
                      )}
                      {typeof product.discountPrice === "number" &&
                      product.discountPrice < product.price ? (
                        <span className="table-subtext tabular-nums">
                          Was {formatPrice(product.price, product.currency)}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <StatusBadge status={product.status} />
                      {product.status === "rejected" && product.rejectionReason ? (
                        <span className="table-subtext">
                          {product.rejectionReason}
                        </span>
                      ) : null}
                    </td>
                    <td className="tabular-nums">{formatDate(product.createdAt)}</td>
                    <td className="table-action">
                      <Link
                        href={`/admin/products/${encodeURIComponent(product.id)}`}
                        className="table-view"
                        aria-label={`Review ${product.title}`}
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
