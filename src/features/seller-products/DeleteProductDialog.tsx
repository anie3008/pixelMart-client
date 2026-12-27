"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { deleteMyProduct } from "@/features/seller-products/sellerProductApi";
import type { SellerProduct } from "@/types/sellerProduct";

type DeleteProductDialogProps = {
  product: SellerProduct;
  onClose: () => void;
  onDeleted: (message: string) => void;
};

export function DeleteProductDialog({
  product,
  onClose,
  onDeleted,
}: DeleteProductDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose]);

  const handleDelete = async () => {
    setError("");
    setIsDeleting(true);
    try {
      const { message } = await deleteMyProduct(product.id);
      onDeleted(message || "Product deleted.");
    } catch (deleteError) {
      if (deleteError instanceof ApiError && deleteError.status === 401) {
        router.replace("/login");
        return;
      }
      if (deleteError instanceof ApiError && deleteError.status === 403) {
        onDeleted("You no longer have permission to delete this product.");
        return;
      }
      if (deleteError instanceof ApiError && deleteError.status === 404) {
        onDeleted("Product no longer exists.");
        return;
      }
      setError(getErrorMessage(deleteError, "Could not delete this product."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        aria-describedby="delete-product-description"
      >
        <h2 className="dialog-title" id="delete-product-title">
          Delete product?
        </h2>
        <p className="dialog-copy" id="delete-product-description">
          <strong>{product.title}</strong> and its uploaded images and files will
          be permanently removed. This cannot be undone.
        </p>

        {error ? (
          <div className="form-feedback form-feedback-error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="dialog-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={onClose}
            disabled={isDeleting}
            autoFocus
          >
            Cancel
          </button>
          <button
            type="button"
            className="button-danger"
            onClick={() => void handleDelete()}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete product"}
          </button>
        </div>
      </div>
    </div>
  );
}
