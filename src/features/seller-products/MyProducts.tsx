"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ApiError } from "@/lib/api";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";
import { listPublicCategories } from "@/features/products/productApi";
import {
  listMyProducts,
} from "@/features/seller-products/sellerProductApi";
import { DeleteProductDialog } from "@/features/seller-products/DeleteProductDialog";
import type { Category } from "@/types/category";
import type { SellerProduct } from "@/types/sellerProduct";

function ProductThumb({ product }: { product: SellerProduct }) {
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

export function MyProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deletingProduct, setDeletingProduct] = useState<SellerProduct | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const [{ data: items }, categoriesResult] = await Promise.all([
        listMyProducts(),
        listPublicCategories().catch(() => null),
      ]);
      setProducts(items);
      setCategories(categoriesResult?.data ?? []);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(getErrorMessage(error, "Could not load your products."));
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  const handleDeleted = (message: string) => {
    setDeletingProduct(null);
    setSuccessMessage(message);
    void loadProducts();
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Seller products</p>
        <h1 className="page-title">My Products</h1>
        <p className="page-subtitle">
          Manage your products and review their approval status. Editing a product
          submits it for review again.
        </p>
      </div>

      {successMessage ? (
        <div
          className="form-feedback form-feedback-success page-feedback"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </div>
      ) : null}

      <section className="surface" aria-labelledby="my-products-heading">
        <div className="surface-header">
          <div>
            <h2 className="surface-title" id="my-products-heading">
              All products
            </h2>
            {!isLoading && !loadError ? (
              <p className="field-hint">
                {products.length === 1 ? "1 product" : `${products.length} products`}
              </p>
            ) : null}
          </div>
          <Link href="/seller/products/new" className="button-primary seller-action-button">
            Add New Product
          </Link>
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
            Loading your products...
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">No products yet</p>
            <p className="field-hint">
              Add your first product to start selling on PixelMart.
            </p>
            <Link href="/seller/products/new" className="button-primary surface-action">
              Add New Product
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">Your products</caption>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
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
                        <ProductThumb product={product} />
                        <div className="product-row-info">
                          <span className="table-primary">{product.title}</span>
                          {product.status === "rejected" && product.rejectionReason ? (
                            <span className="rejection-note">
                              Reason: {product.rejectionReason}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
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
                    <td>{categoryNames.get(product.categoryId) ?? "Uncategorized"}</td>
                    <td>
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="tabular-nums">{formatDate(product.updatedAt)}</td>
                    <td className="table-action">
                      <div className="table-actions">
                        <Link
                          href={`/seller/products/${encodeURIComponent(product.id)}/edit`}
                          className="table-view"
                          aria-label={`Edit ${product.title}`}
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="table-view-danger"
                          onClick={() => {
                            setSuccessMessage("");
                            setDeletingProduct(product);
                          }}
                          aria-label={`Delete ${product.title}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {deletingProduct ? (
        <DeleteProductDialog
          product={deletingProduct}
          onClose={() => setDeletingProduct(null)}
          onDeleted={handleDeleted}
        />
      ) : null}
    </main>
  );
}
