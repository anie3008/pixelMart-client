"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { formatDate, formatFileSize, formatPrice, fileTypeLabel, getErrorMessage } from "@/lib/utils";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { getPublicProductBySlug } from "@/features/products/productApi";
import { ProductGallery } from "@/features/products/ProductGallery";
import type { PublicProduct } from "@/types/product";

type ProductDetailsContentProps = {
  slug: string;
};

export function ProductDetailsContent({ slug }: ProductDetailsContentProps) {
  const [product, setProduct] = useState<PublicProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    setNotFound(false);

    (async () => {
      try {
        const { data } = await getPublicProductBySlug(slug);
        if (active) setProduct(data);
      } catch (loadError) {
        if (!active) return;
        if (loadError instanceof ApiError && loadError.status === 404) {
          setNotFound(true);
        } else {
          setError(getErrorMessage(loadError, "Could not load this product."));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="surface loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading product...
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="page-container">
        <div className="surface empty-state">
          <p className="empty-state-title">Product not found</p>
          <p className="field-hint">
            This product may have been removed or is no longer available.
          </p>
          <Link href="/products" className="button-secondary surface-action">
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="page-container">
        <div className="surface">
          <div className="form-feedback form-feedback-error" role="alert">
            {error || "Could not load this product."}
          </div>
          <Link href="/products" className="button-secondary surface-action">
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.discountPrice! : product.price;

  return (
    <main className="page-container">
      <p className="breadcrumb">
        <Link href="/products" className="auth-inline-link">Products</Link>
        <span aria-hidden="true"> / </span>
        <span>{product.title}</span>
      </p>

      <div className="product-detail-layout">
        <ProductGallery
          title={product.title}
          thumbnail={product.thumbnail}
          previewImages={product.previewImages}
        />

        <div className="product-detail-main">
          <p className="product-detail-category">
            {product.category?.name ?? "Uncategorized"}
          </p>
          <h1 className="product-detail-title">{product.title}</h1>

          <p className="product-detail-seller">
            {product.seller?.storeName
              ? `By ${product.seller.storeName}`
              : "Seller unavailable"}
          </p>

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
              Discounted price
            </p>
          ) : null}

          <div className="product-detail-actions">
            <AddToCartButton productId={product.id} />
            <p className="field-hint">
              Adds this product to your cart. You can review everything before
              checking out.
            </p>
          </div>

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

          <dl className="detail-grid product-detail-meta">
            <div>
              <dt>Category</dt>
              <dd>{product.category?.name ?? "Uncategorized"}</dd>
            </div>
            <div>
              <dt>Seller</dt>
              <dd>{product.seller?.storeName ?? "Unavailable"}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd className="tabular-nums">{formatDate(product.updatedAt)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="surface product-files-section" aria-labelledby="files-heading">
        <div className="surface-header">
          <div>
            <h2 className="surface-title" id="files-heading">Included files</h2>
            <p className="field-hint">Files included with this product.</p>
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
                  <th scope="col">Size</th>
                </tr>
              </thead>
              <tbody>
                {product.files.map((file, index) => (
                  <tr key={`${file.originalName}-${index}`}>
                    <td className="table-primary">{file.originalName}</td>
                    <td>{fileTypeLabel(file.mimeType, file.originalName)}</td>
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
