import Link from "next/link";
import { ProductCard } from "@/features/products/ProductCard";
import type { PublicProduct } from "@/types/product";

type ProductShowcaseSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  products: PublicProduct[];
  emptyMessage: string;
};

export function ProductShowcaseSection({
  id,
  eyebrow,
  title,
  description,
  products,
  emptyMessage,
}: ProductShowcaseSectionProps) {
  return (
    <section className="home-section" id={id} aria-labelledby={`${id}-heading`}>
      <div className="home-section-header">
        <div>
          <p className="home-eyebrow">{eyebrow}</p>
          <h2 className="home-section-title" id={`${id}-heading`}>
            {title}
          </h2>
          <p className="home-section-subtitle">{description}</p>
        </div>
        <Link href="/products" className="table-view home-section-link">
          Explore all products
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="surface empty-state">
          <p className="empty-state-title">Nothing to show yet</p>
          <p className="field-hint">{emptyMessage}</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
