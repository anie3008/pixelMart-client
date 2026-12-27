"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/types/product";

type ProductGalleryProps = {
  title: string;
  thumbnail: ProductImage;
  previewImages: ProductImage[];
};

export function ProductGallery({ title, thumbnail, previewImages }: ProductGalleryProps) {
  const images = [thumbnail, ...previewImages].filter(
    (image, index, all) =>
      image?.url && all.findIndex((item) => item.url === image.url) === index,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeIndex];

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        {activeImage && !failed[activeImage.url] ? (
          <Image
            src={activeImage.url}
            alt={activeImage.name || title}
            fill
            sizes="(max-width: 960px) 100vw, 60vw"
            className="product-gallery-image"
            priority
            onError={() =>
              setFailed((current) => ({ ...current, [activeImage.url]: true }))
            }
          />
        ) : (
          <div className="product-card-placeholder" aria-hidden="true">
            <span className="product-card-placeholder-mark">No preview</span>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="product-gallery-thumbs" aria-label="Product images">
          {images.map((image, index) => {
            const isActive = index === safeIndex;
            const isFailed = failed[image.url];
            return (
              <button
                key={`${image.url}-${index}`}
                type="button"
                className={`product-gallery-thumb ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={isActive}
              >
                {!isFailed ? (
                  <Image
                    src={image.url}
                    alt={image.name || `${title} preview ${index + 1}`}
                    fill
                    sizes="96px"
                    className="product-gallery-thumb-image"
                    onError={() =>
                      setFailed((current) => ({ ...current, [image.url]: true }))
                    }
                  />
                ) : (
                  <span className="product-gallery-thumb-fallback">Image</span>
                )}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
