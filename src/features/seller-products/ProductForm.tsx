"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import {
  formatFileSize,
  getErrorMessage,
  fileTypeLabel,
} from "@/lib/utils";
import { listPublicCategories } from "@/features/products/productApi";
import {
  createMyProduct,
  getMyProduct,
  updateMyProduct,
} from "@/features/seller-products/sellerProductApi";
import {
  fromMinorUnits,
  toMinorUnits,
  validateProductFiles,
} from "@/features/seller-products/sellerProductUtils";
import type { Category } from "@/types/category";
import type { SellerProduct } from "@/types/sellerProduct";

type FormValues = {
  title: string;
  description: string;
  categoryId: string;
  tags: string;
  price: string;
  discountPrice: string;
};

const EMPTY_VALUES: FormValues = {
  title: "",
  description: "",
  categoryId: "",
  tags: "",
  price: "",
  discountPrice: "",
};

type ProductFormProps = {
  productId?: string;
};

function selectedFiles(event: React.ChangeEvent<HTMLInputElement>): File[] {
  return Array.from(event.target.files ?? []);
}

export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(productId);

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [previewImages, setPreviewImages] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await listPublicCategories();
        if (active) setCategories(data);
      } catch (categoryLoadError) {
        if (!active) return;
        if (categoryLoadError instanceof ApiError && categoryLoadError.status === 401) {
          router.replace("/login");
          return;
        }
        setCategoryError(
          getErrorMessage(categoryLoadError, "Could not load categories."),
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    setIsLoading(true);
    setLoadError("");
    (async () => {
      try {
        const { data } = await getMyProduct(productId);
        if (!active) return;
        setProduct(data);
        setValues({
          title: data.title,
          description: data.description,
          categoryId: data.categoryId,
          tags: data.tags.join(", "),
          price: fromMinorUnits(data.price),
          discountPrice:
            data.discountPrice !== undefined
              ? fromMinorUnits(data.discountPrice)
              : "",
        });
      } catch (productLoadError) {
        if (!active) return;
        if (productLoadError instanceof ApiError && productLoadError.status === 401) {
          router.replace("/login");
          return;
        }
        if (
          productLoadError instanceof ApiError &&
          (productLoadError.status === 403 || productLoadError.status === 404)
        ) {
          setLoadError("This product is not available for you to edit.");
          return;
        }
        setLoadError(getErrorMessage(productLoadError, "Could not load this product."));
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [productId, router]);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumbnail);
    setThumbnailPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  useEffect(() => {
    const urls = previewImages.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [previewImages]);

  const updateValue = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const title = values.title.trim();
    const description = values.description.trim();
    const tags = values.tags.trim();
    const priceMinor = toMinorUnits(values.price);
    const hasDiscount = values.discountPrice.trim().length > 0;
    const discountMinor = hasDiscount ? toMinorUnits(values.discountPrice) : null;

    let validationError: string | null = null;
    if (!title || !/[a-zA-Z0-9]/.test(title)) {
      validationError = "Product title is required and must include a letter or number.";
    } else if (!description) {
      validationError = "Description is required.";
    } else if (!values.categoryId) {
      validationError = "Select a category.";
    } else if (priceMinor === null) {
      validationError = "Price must be a positive amount in BDT (up to 2 decimal places).";
    } else if (hasDiscount && discountMinor === null) {
      validationError = "Discount price must be a positive amount in BDT (up to 2 decimal places).";
    } else if (discountMinor !== null && discountMinor >= priceMinor) {
      validationError = "Discount price must be lower than the regular price.";
    } else {
      validationError = validateProductFiles({
        thumbnail,
        previewImages,
        files,
        requireThumbnail: !isEditing,
        requireFiles: !isEditing,
      });
    }

    if (validationError || priceMinor === null) {
      setError(validationError || "Please check the form and try again.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("categoryId", values.categoryId);
    formData.append("tags", tags);
    formData.append("price", String(priceMinor));
    formData.append("discountPrice", discountMinor === null ? "" : String(discountMinor));

    if (thumbnail) formData.append("thumbnail", thumbnail);
    previewImages.forEach((image) => formData.append("previewImages", image));
    files.forEach((file) => formData.append("files", file));

    try {
      if (productId) {
        await updateMyProduct(productId, formData);
      } else {
        await createMyProduct(formData);
      }
      router.push("/seller/products");
      router.refresh();
    } catch (submitError) {
      if (submitError instanceof ApiError && submitError.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        getErrorMessage(
          submitError,
          isEditing
            ? "Could not update this product. Please try again."
            : "Could not create this product. Please try again.",
        ),
      );
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Edit product</h1>
        </div>
        <div className="surface loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading product details...
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Edit product</h1>
        </div>
        <div className="surface">
          <div className="form-feedback form-feedback-error" role="alert">
            {loadError}
          </div>
          <Link href="/seller/products" className="button-secondary surface-action">
            Back to My Products
          </Link>
        </div>
      </main>
    );
  }

  const missingSelectedCategory =
    values.categoryId &&
    !categories.some((category) => category.id === values.categoryId);

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Seller products</p>
        <h1 className="page-title">{isEditing ? "Edit product" : "Add New Product"}</h1>
        <p className="page-subtitle">
          {isEditing
            ? "Update your product details. Saving changes sends the product back to pending review."
            : "Fill in the details and upload your files. New products are submitted for admin review."}
        </p>
      </div>

      {product?.status === "rejected" && product.rejectionReason ? (
        <div className="form-feedback form-feedback-error page-feedback" role="alert">
          Rejection reason: {product.rejectionReason}
        </div>
      ) : null}

      <form className="seller-product-form" onSubmit={handleSubmit} noValidate>
        {error ? (
          <div className="form-feedback form-feedback-error" role="alert">
            {error}
          </div>
        ) : null}

        <section className="surface" aria-labelledby="product-details-heading">
          <div className="surface-header">
            <h2 className="surface-title" id="product-details-heading">
              Product details
            </h2>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="product-title">
                Product title
              </label>
              <input
                id="product-title"
                name="title"
                type="text"
                className="field-input"
                placeholder="e.g. Minimal Landing Page UI Kit"
                value={values.title}
                onChange={(event) => updateValue("title", event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="product-description">
                Description
              </label>
              <textarea
                id="product-description"
                name="description"
                className="field-input field-textarea"
                placeholder="Describe what buyers will receive and how they can use it."
                value={values.description}
                onChange={(event) => updateValue("description", event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="product-category">
                Category
              </label>
              {categoryError ? (
                <p className="field-error" role="alert">
                  {categoryError}
                </p>
              ) : null}
              <select
                id="product-category"
                name="categoryId"
                className="field-input field-select"
                value={values.categoryId}
                onChange={(event) => updateValue("categoryId", event.target.value)}
                disabled={isSubmitting || categories.length === 0}
                required
              >
                <option value="">
                  {categories.length === 0 ? "No categories available" : "Select a category"}
                </option>
                {missingSelectedCategory ? (
                  <option value={values.categoryId}>Current category (unavailable)</option>
                ) : null}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <p className="field-hint">
                Categories are managed by PixelMart admins.
              </p>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="product-tags">
                Tags <span className="field-optional">(optional)</span>
              </label>
              <input
                id="product-tags"
                name="tags"
                type="text"
                className="field-input"
                placeholder="ui kit, figma, dashboard"
                value={values.tags}
                onChange={(event) => updateValue("tags", event.target.value)}
                disabled={isSubmitting}
              />
              <p className="field-hint">Separate tags with commas.</p>
            </div>

            <div className="form-grid form-grid-two">
              <div className="field">
                <label className="field-label" htmlFor="product-price">
                  Price (BDT)
                </label>
                <input
                  id="product-price"
                  name="price"
                  type="text"
                  inputMode="decimal"
                  className="field-input"
                  placeholder="e.g. 500"
                  value={values.price}
                  onChange={(event) => updateValue("price", event.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="product-discount-price">
                  Discount price (BDT){" "}
                  <span className="field-optional">(optional)</span>
                </label>
                <input
                  id="product-discount-price"
                  name="discountPrice"
                  type="text"
                  inputMode="decimal"
                  className="field-input"
                  placeholder="Leave empty for no discount"
                  value={values.discountPrice}
                  onChange={(event) => updateValue("discountPrice", event.target.value)}
                  disabled={isSubmitting}
                />
                <p className="field-hint">Must be lower than the regular price.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="surface" aria-labelledby="product-media-heading">
          <div className="surface-header">
            <div>
              <h2 className="surface-title" id="product-media-heading">
                Images and files
              </h2>
              <p className="field-hint">
                JPEG, PNG, or WEBP images up to 5MB each. Downloadable files up to
                100MB each.
              </p>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="product-thumbnail">
                Thumbnail image {isEditing ? "(optional replacement)" : "*"}
              </label>
              {product ? (
                <div className="existing-media">
                  <div className="existing-thumb">
                    <Image
                      src={product.thumbnail.url}
                      alt={product.thumbnail.name || product.title}
                      fill
                      sizes="96px"
                      className="table-thumb-image"
                    />
                  </div>
                  <div className="upload-file-info">
                    <span className="table-primary">Current thumbnail</span>
                    <span className="field-hint">{product.thumbnail.name}</span>
                  </div>
                </div>
              ) : null}
              <input
                id="product-thumbnail"
                name="thumbnail"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="field-input field-file"
                onChange={(event) => setThumbnail(selectedFiles(event)[0] ?? null)}
                disabled={isSubmitting}
                required={!isEditing}
              />
              {thumbnail ? (
                <div className="upload-selection">
                  {thumbnailPreviewUrl ? (
                    <div className="existing-thumb">
                      {/* Object URLs are local previews, not remote images. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumbnailPreviewUrl}
                        alt="Selected thumbnail preview"
                        className="table-thumb-image"
                      />
                    </div>
                  ) : null}
                  <div className="upload-file-info">
                    <span className="table-primary">{thumbnail.name}</span>
                    <span className="field-hint">{formatFileSize(thumbnail.size)}</span>
                  </div>
                </div>
              ) : null}
              {isEditing ? (
                <p className="field-hint">
                  Leave empty to keep your current thumbnail.
                </p>
              ) : null}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="product-preview-images">
                Preview images <span className="field-optional">(optional)</span>
              </label>
              {product && product.previewImages.length > 0 ? (
                <div className="existing-media-list">
                  <span className="field-hint">Current preview images:</span>
                  <div className="existing-media-row">
                    {product.previewImages.map((image, index) => (
                      <div key={`${image.url}-${index}`} className="existing-media-item">
                        <div className="existing-thumb">
                          <Image
                            src={image.url}
                            alt={image.name || `Preview ${index + 1}`}
                            fill
                            sizes="72px"
                            className="table-thumb-image"
                          />
                        </div>
                        <span className="field-hint" title={image.name}>
                          {image.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              <input
                id="product-preview-images"
                name="previewImages"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="field-input field-file"
                onChange={(event) => setPreviewImages(selectedFiles(event))}
                disabled={isSubmitting}
              />
              {previewImages.length > 0 ? (
                <div className="existing-media-row">
                  {previewImages.map((image, index) => (
                    <div key={`${image.name}-${image.size}-${index}`} className="existing-media-item">
                      <div className="existing-thumb">
                        {/* Object URLs are local previews, not remote images. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrls[index]}
                          alt={`Selected preview ${index + 1}`}
                          className="table-thumb-image"
                        />
                      </div>
                      <div className="upload-file-info">
                        <span className="field-hint" title={image.name}>
                          {image.name}
                        </span>
                        <span className="field-hint">{formatFileSize(image.size)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {isEditing ? (
                <p className="field-hint">
                  Uploading preview images replaces all current preview images.
                </p>
              ) : (
                <p className="field-hint">Up to 8 images.</p>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="product-files">
                Downloadable product files {isEditing ? "(optional replacement)" : "*"}
              </label>
              {product && product.files.length > 0 ? (
                <div className="upload-file-list">
                  <span className="field-hint">Current files:</span>
                  <ul>
                    {product.files.map((file, index) => (
                      <li key={`${file.originalName}-${index}`}>
                        <span className="table-primary">{file.originalName}</span>{" "}
                        <span className="field-hint">
                          ({fileTypeLabel(file.mimeType, file.originalName)},{" "}
                          {formatFileSize(file.size)})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <input
                id="product-files"
                name="files"
                type="file"
                multiple
                className="field-input field-file"
                onChange={(event) => setFiles(selectedFiles(event))}
                disabled={isSubmitting}
                required={!isEditing}
              />
              {files.length > 0 ? (
                <div className="upload-file-list">
                  <span className="field-hint">Selected files:</span>
                  <ul>
                    {files.map((file, index) => (
                      <li key={`${file.name}-${file.size}-${index}`}>
                        <span className="table-primary">{file.name}</span>{" "}
                        <span className="field-hint">
                          ({fileTypeLabel(file.type, file.name)},{" "}
                          {formatFileSize(file.size)})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {isEditing ? (
                <p className="field-hint">
                  Uploading files replaces all current downloadable files.
                </p>
              ) : (
                <p className="field-hint">Up to 10 files.</p>
              )}
            </div>
          </div>
        </section>

        <div className="form-actions seller-form-actions">
          <button type="submit" className="button-primary" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? "Uploading and saving..."
                : "Uploading and submitting..."
              : isEditing
                ? "Save changes"
                : "Submit product for review"}
          </button>
          <Link href="/seller/products" className="button-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
