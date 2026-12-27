"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ApiError } from "@/lib/api";
import {
  fileTypeLabel,
  formatDate,
  formatFileSize,
  formatPrice,
  getErrorMessage,
} from "@/lib/utils";
import { ProductGallery } from "@/features/products/ProductGallery";
import {
  approveAdminProduct,
  EMPTY_ADMIN_PRODUCT_LOOKUPS,
  getAdminProduct,
  getAdminProductLookups,
  rejectAdminProduct,
  resolveSellerLabel,
  type AdminProductLookups,
} from "@/features/admin-products/adminProductApi";
import type { SellerProduct } from "@/types/sellerProduct";

type ActionMode = "idle" | "approve" | "reject";

type AdminProductReviewProps = {
  productId: string;
};

export function AdminProductReview({ productId }: AdminProductReviewProps) {
  const router = useRouter();
  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [lookups, setLookups] = useState<AdminProductLookups>(
    EMPTY_ADMIN_PRODUCT_LOOKUPS,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isActing, setIsActing] = useState(false);
  const [mode, setMode] = useState<ActionMode>("idle");
  const [rejectionReason, setRejectionReason] = useState("");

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

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await getAdminProduct(productId);
      setProduct(data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(getErrorMessage(error, "Could not load this product."));
    } finally {
      setIsLoading(false);
    }
  }, [productId, router]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleActionError = (error: unknown) => {
    setActionError(
      getErrorMessage(error, "Could not update this product. Please try again."),
    );
    if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
      void loadDetail();
    }
  };

  const handleApprove = async () => {
    setActionError("");
    setSuccessMessage("");
    setIsActing(true);
    try {
      const { data, message } = await approveAdminProduct(productId);
      setProduct(data);
      setMode("idle");
      setSuccessMessage(message || "Product approved.");
      router.refresh();
    } catch (error) {
      handleActionError(error);
    } finally {
      setIsActing(false);
    }
  };

  const handleReject = async () => {
    setActionError("");
    setSuccessMessage("");
    setIsActing(true);
    try {
      const { data, message } = await rejectAdminProduct(
        productId,
        rejectionReason.trim() || undefined,
      );
      setProduct(data);
      setMode("idle");
      setRejectionReason("");
      setSuccessMessage(message || "Product rejected.");
      router.refresh();
    } catch (error) {
      handleActionError(error);
    } finally {
      setIsActing(false);
    }
  };

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Product review</h1>
          <p className="page-subtitle">Loading product details...</p>
        </div>
        <div className="loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading product...
        </div>
      </main>
    );
  }

  if (loadError || !product) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Product review</h1>
          <p className="page-subtitle">Review product details and moderation status.</p>
        </div>
        <div className="form-feedback form-feedback-error" role="alert">
          {loadError || "Product not found."}
        </div>
        <div className="action-row">
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => void loadDetail()}
            disabled={isLoading}
          >
            Try again
          </button>
          <Link href="/admin/products" className="button-secondary surface-action">
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.discountPrice! : product.price;
  const isPending = product.status === "pending";
  const sellerName = resolveSellerLabel(product.sellerId, lookups);
  const contactInfo = lookups.contactInfos.get(product.sellerId);
  const categoryName = lookups.categoryNames.get(product.categoryId) ?? "Uncategorized";

  return (
    <main className="page-container">
      <p className="breadcrumb">
        <Link href="/admin/products" className="auth-inline-link">
          Products
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{product.title}</span>
      </p>

      {successMessage ? (
        <div
          className="form-feedback form-feedback-success page-feedback"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </div>
      ) : null}

      {actionError ? (
        <div className="form-feedback form-feedback-error page-feedback" role="alert">
          {actionError}
        </div>
      ) : null}

      <div className="product-detail-layout">
        <ProductGallery
          title={product.title}
          thumbnail={product.thumbnail}
          previewImages={product.previewImages}
        />

        <div className="product-detail-main">
          <p className="product-detail-category">{categoryName}</p>
          <h1 className="product-detail-title">{product.title}</h1>

          <div className="details-title-row">
            <p className="product-detail-seller">By {sellerName}</p>
            <StatusBadge status={product.status} />
          </div>

          <div className="product-detail-price-row">
            <span className="product-detail-price">
              {formatPrice(displayPrice, product.currency)}
            </span>
            {hasDiscount ? (
              <span className="product-detail-price-original">
                {formatPrice(product.price, product.currency)}
              </span>
            ) : null}
          </div>
          {hasDiscount ? (
            <p className="product-detail-discount-note">
              Discounted price (regular price{" "}
              {formatPrice(product.price, product.currency)})
            </p>
          ) : null}

          <div className="product-detail-section">
            <h2 className="product-detail-label">Description</h2>
            <p className="product-detail-description">{product.description}</p>
          </div>

          {product.tags.length > 0 ? (
            <div className="product-detail-section">
              <h2 className="product-detail-label">Tags</h2>
              <div className="tag-list">
                {product.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {product.status === "rejected" && product.rejectionReason ? (
            <div className="detail-note">
              <h2 className="product-detail-label">Rejection reason</h2>
              <p className="surface-copy rejection-note">{product.rejectionReason}</p>
            </div>
          ) : null}

          <dl className="detail-grid product-detail-meta">
            <div>
              <dt>Category</dt>
              <dd>{categoryName}</dd>
            </div>
            <div>
              <dt>Seller / store</dt>
              <dd>{sellerName}</dd>
            </div>
            <div>
              <dt>Seller ID</dt>
              <dd className="detail-mono">{product.sellerId}</dd>
            </div>
            {contactInfo ? (
              <div>
                <dt>Store contact information</dt>
                <dd>{contactInfo}</dd>
              </div>
            ) : null}
            <div>
              <dt>Created</dt>
              <dd className="tabular-nums">{formatDate(product.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd className="tabular-nums">{formatDate(product.updatedAt)}</dd>
            </div>
          </dl>

          <div className="details-actions">
            <h2 className="surface-title">Moderation</h2>
            {!isPending ? (
              <p className="field-hint">
                Only pending products can be approved or rejected.
              </p>
            ) : null}

            {!isPending || mode === "idle" ? (
              <>
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => {
                    setActionError("");
                    setSuccessMessage("");
                    setMode("approve");
                  }}
                  disabled={!isPending || isActing}
                >
                  Approve product
                </button>
                <button
                  type="button"
                  className="button-danger"
                  onClick={() => {
                    setActionError("");
                    setSuccessMessage("");
                    setMode("reject");
                  }}
                  disabled={!isPending || isActing}
                >
                  Reject product
                </button>
              </>
            ) : null}

            {isPending && mode === "approve" ? (
              <div className="confirm-block">
                <p className="surface-copy">
                  Approving makes this product visible in the public marketplace.
                  Continue?
                </p>
                <div className="action-row">
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => void handleApprove()}
                    disabled={isActing}
                  >
                    {isActing ? "Approving..." : "Confirm approval"}
                  </button>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => setMode("idle")}
                    disabled={isActing}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}

            {isPending && mode === "reject" ? (
              <div className="confirm-block">
                <div className="field">
                  <label className="field-label" htmlFor="rejectionReason">
                    Rejection reason <span className="field-optional">(optional)</span>
                  </label>
                  <textarea
                    id="rejectionReason"
                    name="rejectionReason"
                    className="field-input field-textarea"
                    rows={3}
                    placeholder="Explain why this product was rejected"
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    disabled={isActing}
                  />
                  <p className="field-hint">
                    The seller can see this reason on their product.
                  </p>
                </div>
                <div className="action-row">
                  <button
                    type="button"
                    className="button-danger"
                    onClick={() => void handleReject()}
                    disabled={isActing}
                  >
                    {isActing ? "Rejecting..." : "Confirm rejection"}
                  </button>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => {
                      setMode("idle");
                      setRejectionReason("");
                    }}
                    disabled={isActing}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <section className="surface product-files-section" aria-labelledby="admin-files-heading">
        <div className="surface-header">
          <div>
            <h2 className="surface-title" id="admin-files-heading">
              Included files
            </h2>
            <p className="field-hint">
              Private downloadable files included with this product.
            </p>
          </div>
        </div>

        {product.files.length === 0 ? (
          <p className="field-hint">No file information available.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">Product files</caption>
              <thead>
                <tr>
                  <th scope="col">File name</th>
                  <th scope="col">Type</th>
                  <th scope="col">MIME type</th>
                  <th scope="col">Size</th>
                </tr>
              </thead>
              <tbody>
                {product.files.map((file, index) => (
                  <tr key={`${file.originalName}-${index}`}>
                    <td className="table-primary">{file.originalName}</td>
                    <td>{fileTypeLabel(file.mimeType, file.originalName)}</td>
                    <td className="detail-mono">{file.mimeType}</td>
                    <td className="tabular-nums">{formatFileSize(file.size)}</td>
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
