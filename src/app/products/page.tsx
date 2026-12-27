import { Suspense } from "react";
import { ProductsPageContent } from "@/features/products/ProductsPageContent";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="page-container">
          <div className="surface loading-block" aria-live="polite">
            <span className="loading-dot" aria-hidden="true" />
            Loading products...
          </div>
        </main>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
