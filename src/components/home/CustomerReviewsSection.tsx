import Link from "next/link";
import type { CustomerReview } from "@/types/home";

type CustomerReviewsSectionProps = {
  reviews: CustomerReview[];
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="review-stars" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(Math.max(1, Math.min(5, Math.round(rating))))}
      <span className="review-stars-empty" aria-hidden="true">
        {"★".repeat(5 - Math.max(1, Math.min(5, Math.round(rating))))}
      </span>
    </span>
  );
}

export function CustomerReviewsSection({ reviews }: CustomerReviewsSectionProps) {
  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="home-section" id="customer-reviews" aria-labelledby="reviews-heading">
      <div className="home-section-header">
        <div>
          <p className="home-eyebrow">From buyers</p>
          <h2 className="home-section-title" id="reviews-heading">
            Customer reviews
          </h2>
          <p className="home-section-subtitle">
            Reviews written by buyers after a paid purchase.
          </p>
        </div>
      </div>

      <div className="review-grid">
        {reviews.map((review) => (
          <article key={review.id} className="review-card">
            <Stars rating={review.rating} />
            <p className="review-comment">“{review.comment}”</p>
            <div className="review-footer">
              <p className="reviewer-name">{review.reviewerName}</p>
              <Link
                href={`/products/${encodeURIComponent(review.productSlug)}`}
                className="review-product"
              >
                {review.productName}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
