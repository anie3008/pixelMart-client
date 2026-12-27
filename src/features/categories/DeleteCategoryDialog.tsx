"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { deleteCategory } from "@/features/categories/categoryApi";
import type { Category } from "@/types/category";

type DeleteCategoryDialogProps = {
  category: Category;
  onClose: () => void;
  onDeleted: (message: string) => void;
};

export function DeleteCategoryDialog({
  category,
  onClose,
  onDeleted,
}: DeleteCategoryDialogProps) {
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
      const { message } = await deleteCategory(category.id);
      onDeleted(message || "Category deleted.");
    } catch (deleteError) {
      if (deleteError instanceof ApiError && deleteError.status === 404) {
        onDeleted("Category no longer exists.");
        return;
      }
      setError(getErrorMessage(deleteError, "Could not delete this category."));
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
        aria-labelledby="delete-category-title"
        aria-describedby="delete-category-description"
      >
        <h2 className="dialog-title" id="delete-category-title">
          Delete category?
        </h2>
        <p className="dialog-copy" id="delete-category-description">
          <strong>{category.name}</strong> will be removed from PixelMart. This cannot be undone.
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
            {isDeleting ? "Deleting..." : "Delete category"}
          </button>
        </div>
      </div>
    </div>
  );
}
