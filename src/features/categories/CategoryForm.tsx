"use client";

import { useState } from "react";
import { createCategory, updateCategory } from "@/features/categories/categoryApi";
import { getErrorMessage } from "@/lib/utils";
import type { Category, CategoryFormValues } from "@/types/category";

type CategoryFormProps = {
  editingCategory: Category | null;
  onSaved: (message: string) => void;
  onCancelEdit: () => void;
};

export function CategoryForm({
  editingCategory,
  onSaved,
  onCancelEdit,
}: CategoryFormProps) {
  const [values, setValues] = useState<CategoryFormValues>({
    name: editingCategory?.name ?? "",
    slug: editingCategory?.slug ?? "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = editingCategory !== null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const trimmedName = values.name.trim();
    const trimmedSlug = values.slug.trim();

    if (!trimmedName) {
      setError("Name is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = editingCategory
        ? await updateCategory(editingCategory.id, {
            name: trimmedName,
            slug: trimmedSlug,
          })
        : await createCategory({
            name: trimmedName,
            ...(trimmedSlug ? { slug: trimmedSlug } : {}),
          });

      if (!isEditing) {
        setValues({ name: "", slug: "" });
      }
      onSaved(result.message || (isEditing ? "Category updated." : "Category created."));
    } catch (submitError) {
      setError(
        getErrorMessage(
          submitError,
          isEditing ? "Could not update this category." : "Could not create this category.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="surface" aria-labelledby="category-form-heading">
      <div className="surface-header">
        <div>
          <h2 className="surface-title" id="category-form-heading">
            {isEditing ? "Edit category" : "Add category"}
          </h2>
          <p className="field-hint">
            {isEditing
              ? "Update the category name or slug. Leave the slug empty to generate it from the name."
              : "Slug is optional; leave it empty to generate one from the name."}
          </p>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error ? (
          <div className="form-feedback form-feedback-error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="field">
          <label className="field-label" htmlFor="category-name">
            Name
          </label>
          <input
            id="category-name"
            name="name"
            type="text"
            className="field-input"
            placeholder="e.g. UI Kits"
            value={values.name}
            onChange={(event) =>
              setValues((current) => ({ ...current, name: event.target.value }))
            }
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="category-slug">
            Slug <span className="field-optional">(optional)</span>
          </label>
          <input
            id="category-slug"
            name="slug"
            type="text"
            className="field-input"
            placeholder="e.g. ui-kits"
            value={values.slug}
            onChange={(event) =>
              setValues((current) => ({ ...current, slug: event.target.value }))
            }
            disabled={isSubmitting}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="button-primary" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? "Saving..."
                : "Adding..."
              : isEditing
                ? "Save changes"
                : "Add category"}
          </button>
          {isEditing ? (
            <button
              type="button"
              className="button-secondary"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
