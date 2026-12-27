import Link from "next/link";
import type { FeaturedCreator } from "@/types/home";

type FeaturedCreatorsSectionProps = {
  creators: FeaturedCreator[];
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function FeaturedCreatorsSection({ creators }: FeaturedCreatorsSectionProps) {
  return (
    <section className="home-section" id="featured-creators" aria-labelledby="creators-heading">
      <div className="home-section-header">
        <div>
          <p className="home-eyebrow">Creators</p>
          <h2 className="home-section-title" id="creators-heading">
            Featured creators
          </h2>
          <p className="home-section-subtitle">
            Active sellers publishing digital resources for the PixelMart community.
          </p>
        </div>
      </div>

      {creators.length === 0 ? (
        <div className="surface empty-state">
          <p className="empty-state-title">No featured creators yet</p>
          <p className="field-hint">
            Creators appear here once they have approved products in the marketplace.
          </p>
        </div>
      ) : (
        <div className="creator-grid">
          {creators.map((creator) => {
            const displayName = creator.storeName || creator.name;
            return (
              <article key={creator.id} className="creator-card">
                <div className="creator-card-top">
                  {creator.image ? (
                    <img
                      src={creator.image}
                      alt=""
                      className="creator-avatar"
                      loading="lazy"
                    />
                  ) : (
                    <span className="creator-avatar creator-avatar-fallback" aria-hidden="true">
                      {initials(displayName) || "PM"}
                    </span>
                  )}
                  <div className="creator-card-info">
                    <h3 className="creator-name">{displayName}</h3>
                    <p className="creator-count">
                      {creator.publishedProductCount}{" "}
                      {creator.publishedProductCount === 1
                        ? "published product"
                        : "published products"}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/products?search=${encodeURIComponent(displayName)}`}
                  className="table-view creator-link"
                >
                  Explore products
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
