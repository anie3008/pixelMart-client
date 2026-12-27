"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils";
import { listMyProducts } from "@/features/seller-products/sellerProductApi";
import type { SellerProduct } from "@/types/sellerProduct";

export function SellerDashboard() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await listMyProducts();
      setProducts(data);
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

  const counts = {
    total: products.length,
    approved: products.filter((product) => product.status === "approved").length,
    pending: products.filter((product) => product.status === "pending").length,
    rejected: products.filter((product) => product.status === "rejected").length,
  };

  const userName = session?.user?.name || session?.user?.email || "";

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Seller dashboard</p>
        <h1 className="page-title">
          {userName ? `Welcome, ${userName}` : "Welcome"}
        </h1>
        <p className="page-subtitle">
          Review your product submissions and publish new digital products.
        </p>
      </div>

      <div className="action-row seller-dashboard-actions">
        <Link href="/seller/products/new" className="button-primary">
          Add New Product
        </Link>
        <Link href="/seller/products" className="button-secondary">
          My Products
        </Link>
      </div>

      {loadError ? (
        <div className="surface page-feedback">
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
        <div className="stats-grid" aria-live="polite">
          {["Total products", "Approved", "Pending", "Rejected"].map((label) => (
            <div key={label} className="surface stat-card">
              <span className="stat-label">{label}</span>
              <span className="stat-value">
                <span className="loading-dot" aria-hidden="true" />
              </span>
            </div>
          ))}
        </div>
      ) : counts.total === 0 ? (
        <div className="surface empty-state">
          <p className="empty-state-title">No products yet</p>
          <p className="field-hint">
            Add your first product to submit it for review. New products start as pending.
          </p>
          <Link href="/seller/products/new" className="button-primary surface-action">
            Add New Product
          </Link>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="surface stat-card">
            <span className="stat-label">Total products</span>
            <span className="stat-value tabular-nums">{counts.total}</span>
          </div>
          <div className="surface stat-card">
            <span className="stat-label">Approved</span>
            <span className="stat-value stat-value-approved tabular-nums">
              {counts.approved}
            </span>
          </div>
          <div className="surface stat-card">
            <span className="stat-label">Pending</span>
            <span className="stat-value stat-value-pending tabular-nums">
              {counts.pending}
            </span>
          </div>
          <div className="surface stat-card">
            <span className="stat-label">Rejected</span>
            <span className="stat-value stat-value-rejected tabular-nums">
              {counts.rejected}
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
