"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { formatPrice } from "@/lib/utils";
import type { PublicProduct } from "@/types/product";

type ProductCardProps = {
  product: PublicProduct;
};

export function ProductCard({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.discountPrice! : product.price;
  const showImage = product.thumbnail?.url && !imageFailed;

  return (
    <article className="product-card">
      <Link
        href={`/products/${encodeURIComponent(product.slug)}`}
        className="product-card-link"
        aria-label={`View ${product.title}`}
      >
        <div className="product-card-media">
          {showImage ? (
            <Image
              src={product.thumbnail.url}
              alt={product.thumbnail.name || product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 25vw"
              className="product-card-image"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="product-card-placeholder" aria-hidden="true">
              <span className="product-card-placeholder-mark">PixelMart</span>
            </div>
          )}
        </div>

        <div className="product-card-body">
          <div className="product-card-meta">
            <span className="product-card-category">
              {product.category?.name ?? "Uncategorized"}
            </span>
          </div>

          <h3 className="product-card-title">{product.title}</h3>

          <p className="product-card-seller">
            {product.seller?.storeName
              ? `By ${product.seller.storeName}`
              : "Seller unavailable"}
          </p>

          <p className="product-card-rating">
            {product.reviewCount > 0 ? (
              <>
                <span aria-hidden="true">★</span>{" "}
                <strong>{product.averageRating.toFixed(1)}</strong>{" "}
                <span>
                  ({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </p>

          <div className="product-card-price-row">
            <span className="product-card-price">
              {formatPrice(displayPrice, product.currency)}
            </span>
            {hasDiscount ? (
              <>
                <span className="product-card-price-original">
                  {formatPrice(product.price, product.currency)}
                </span>
                <span className="product-card-discount">Save</span>
              </>
            ) : null}
          </div>
        </div>
      </Link>

      <div className="product-card-footer">
        <AddToCartButton productId={product.id} />
        <Link
          href={`/products/${encodeURIComponent(product.slug)}`}
          className="table-view product-card-details-link"
        >
          View details
        </Link>
      </div>
    </article>
  );
}
