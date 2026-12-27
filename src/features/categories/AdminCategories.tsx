"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDate, getErrorMessage } from "@/lib/utils";
import { listCategories } from "@/features/categories/categoryApi";
import { CategoryForm } from "@/features/categories/CategoryForm";
import { DeleteCategoryDialog } from "@/features/categories/DeleteCategoryDialog";
import type { Category } from "@/types/category";

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await listCategories();
      setCategories(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, "Could not load categories."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const handleSaved = (message: string) => {
    setSuccessMessage(message);
    setEditingCategory(null);
    void loadCategories();
  };

  const handleDeleted = (message: string) => {
    setSuccessMessage(message);
    setDeletingCategory(null);
    void loadCategories();
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <h1 className="page-title">Categories</h1>
        <p className="page-subtitle">
          Create, rename, and remove the categories sellers use for their products.
        </p>
      </div>

      {successMessage ? (
        <div className="form-feedback form-feedback-success page-feedback" role="status" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      <div className="admin-layout">
        <section className="surface" aria-labelledby="categories-table-heading">
          <div className="surface-header">
            <h2 className="surface-title" id="categories-table-heading">
              All categories
            </h2>
          </div>

          {loadError ? (
            <div>
              <div className="form-feedback form-feedback-error" role="alert">
                {loadError}
              </div>
              <button
                type="button"
                className="button-secondary surface-action"
                onClick={() => void loadCategories()}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Try again"}
              </button>
            </div>
          ) : isLoading ? (
            <div className="loading-block" aria-live="polite">
              <span className="loading-dot" aria-hidden="true" />
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="empty-state">
              <p>No categories yet.</p>
              <p className="field-hint">
                Add a category using the form to get started.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <caption className="visually-hidden">Categories</caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Slug</th>
                    <th scope="col">Created</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      className={
                        editingCategory?.id === category.id ? "is-selected" : undefined
                      }
                    >
                      <td className="table-primary">{category.name}</td>
                      <td className="category-slug">{category.slug}</td>
                      <td className="tabular-nums">{formatDate(category.createdAt)}</td>
                      <td className="table-action">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-view"
                            onClick={() => {
                              setSuccessMessage("");
                              setEditingCategory(category);
                            }}
                            aria-label={`Edit ${category.name}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="table-view-danger"
                            onClick={() => {
                              setSuccessMessage("");
                              setDeletingCategory(category);
                            }}
                            aria-label={`Delete ${category.name}`}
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

        <CategoryForm
          key={editingCategory?.id ?? "new"}
          editingCategory={editingCategory}
          onSaved={handleSaved}
          onCancelEdit={() => setEditingCategory(null)}
        />
      </div>

      {deletingCategory ? (
        <DeleteCategoryDialog
          category={deletingCategory}
          onClose={() => setDeletingCategory(null)}
          onDeleted={handleDeleted}
        />
      ) : null}
    </main>
  );
}
