"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MarketplaceSearch } from "@/features/search/MarketplaceSearch";
import { ProductCard } from "@/features/products/ProductCard";
import { Pagination } from "@/features/products/Pagination";
import { listPublicCategories, listPublicProducts } from "@/features/products/productApi";
import { PRODUCT_FILE_TYPE_OPTIONS, PRODUCT_SORT_OPTIONS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";
import type { Category } from "@/types/category";
import type { ProductSort, PublicProduct, ProductsMeta } from "@/types/product";

const DEFAULT_META: ProductsMeta = { page: 1, limit: 12, total: 0, totalPages: 0 };
const SORT_VALUES = new Set(["latest", "price_asc", "price_desc"]);
const FILE_TYPE_VALUES = new Set(PRODUCT_FILE_TYPE_OPTIONS.map((option) => option.value));

function parseSort(value: string | null): ProductSort {
  if (value && SORT_VALUES.has(value)) return value as ProductSort;
  return "latest";
}

function parseFileType(value: string | null): string {
  if (value && FILE_TYPE_VALUES.has(value as (typeof PRODUCT_FILE_TYPE_OPTIONS)[number]["value"])) {
    return value;
  }
  return "";
}

function parsePositivePage(value: string | null): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const n = Number(value);
  return n >= 1 ? n : 1;
}

function toBdtInput(minorUnits: string | null): string {
  if (!minorUnits || !/^\d+$/.test(minorUnits)) return "";
  const value = Number(minorUnits) / 100;
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, "");
}

function toMinorUnits(bdtInput: string): string | null {
  const trimmed = bdtInput.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return "invalid";
  const [whole, fraction = ""] = trimmed.split(".");
  const minor = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  if (!Number.isFinite(minor) || minor < 0) return "invalid";
  return String(minor);
}

type Filters = {
  search: string;
  category: string;
  minPrice: string; // minor units
  maxPrice: string; // minor units
  fileType: string;
  sort: ProductSort;
  page: number;
};

function filtersFromParams(params: URLSearchParams): Filters {
  return {
    search: params.get("search")?.trim().slice(0, 100) ?? "",
    category: params.get("category")?.trim() ?? "",
    minPrice: /^\d+$/.test(params.get("minPrice") ?? "") ? (params.get("minPrice") as string) : "",
    maxPrice: /^\d+$/.test(params.get("maxPrice") ?? "") ? (params.get("maxPrice") as string) : "",
    fileType: parseFileType(params.get("fileType")?.trim() ?? null),
    sort: parseSort(params.get("sort")),
    page: parsePositivePage(params.get("page")),
  };
}

function buildParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.fileType) params.set("fileType", filters.fileType);
  if (filters.sort !== "latest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

export function ProductsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);

  const [searchInput, setSearchInput] = useState(filters.search);
  const [minPriceInput, setMinPriceInput] = useState(toBdtInput(filters.minPrice));
  const [maxPriceInput, setMaxPriceInput] = useState(toBdtInput(filters.maxPrice));
  const [priceError, setPriceError] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesError, setCategoriesError] = useState("");

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [meta, setMeta] = useState<ProductsMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Keep inputs in sync when URL changes externally (back/forward, direct load).
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    setMinPriceInput(toBdtInput(filters.minPrice));
    setMaxPriceInput(toBdtInput(filters.maxPrice));
    setPriceError("");
  }, [filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await listPublicCategories();
        if (active) setCategories(data);
      } catch (error) {
        if (active) setCategoriesError(getErrorMessage(error, "Could not load categories."));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateFilters = useCallback(
    (patch: Partial<Filters>, options?: { resetPage?: boolean }) => {
      const next: Filters = {
        ...filters,
        ...patch,
      };
      if (options?.resetPage !== false) {
        next.page = 1;
      }
      const qs = buildParams(next).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  // Debounce search -> URL.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === filters.search) return;
    const timer = window.setTimeout(() => {
      updateFilters({ search: trimmed });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchInput, filters.search, updateFilters]);

  // Fetch products when query params change.
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError("");

    (async () => {
      try {
        const result = await listPublicProducts({
          search: filters.search || undefined,
          category: filters.category || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          fileType: filters.fileType || undefined,
          sort: filters.sort,
          page: String(filters.page),
          limit: "12",
        });
        if (!active) return;
        setProducts(result.data);
        setMeta(result.meta);
      } catch (error) {
        if (!active) return;
        setProducts([]);
        setMeta(DEFAULT_META);
        setLoadError(getErrorMessage(error, "Could not load products."));
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [filters, reloadKey]);

  const applyPriceFilter = () => {
    const minMinor = toMinorUnits(minPriceInput);
    const maxMinor = toMinorUnits(maxPriceInput);

    if (minMinor === "invalid" || maxMinor === "invalid") {
      setPriceError("Enter valid prices (numbers, up to 2 decimal places).");
      return;
    }
    if (minMinor !== null && maxMinor !== null && Number(minMinor) > Number(maxMinor)) {
      setPriceError("Minimum price cannot be greater than maximum price.");
      return;
    }

    setPriceError("");
    updateFilters({
      minPrice: minMinor ?? "",
      maxPrice: maxMinor ?? "",
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setPriceError("");
    router.replace(pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.fileType ||
      filters.sort !== "latest",
  );

  const resultLabel = isLoading
    ? "Loading products..."
    : meta.total === 1
      ? "1 product"
      : `${meta.total} products`;

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Marketplace</p>
        <h1 className="page-title">Browse digital products</h1>
        <p className="page-subtitle">
          Discover templates, assets, and digital goods made by independent creators.
        </p>
      </div>

      <div className="catalog-layout">
        <aside className="surface catalog-filters" aria-labelledby="filters-heading">
          <div className="surface-header catalog-filters-header">
            <div>
              <h2 className="surface-title" id="filters-heading">Filters</h2>
              <p className="field-hint">Refine the product list.</p>
            </div>
            {hasActiveFilters ? (
              <button type="button" className="table-view" onClick={clearFilters}>
                Clear all
              </button>
            ) : null}
          </div>

          <div className="catalog-filter-group">
            <MarketplaceSearch
              id="product-search"
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={(keyword) => updateFilters({ search: keyword })}
              placeholder="Search name, description, tag, or store..."
              hint="Results update automatically."
              showButton={false}
            />
          </div>

          <div className="catalog-filter-group">
            <label className="field-label" htmlFor="product-category">Category</label>
            <select
              id="product-category"
              className="field-input field-select"
              value={filters.category}
              onChange={(event) => updateFilters({ category: event.target.value })}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categoriesError ? (
              <p className="field-error" role="status">{categoriesError}</p>
            ) : null}
          </div>

          <div className="catalog-filter-group">
            <fieldset className="catalog-fieldset">
              <legend className="field-label">Price range (BDT)</legend>
              <div className="price-range-inputs">
                <div className="field">
                  <label className="field-label catalog-sublabel" htmlFor="min-price">Min</label>
                  <input
                    id="min-price"
                    type="text"
                    inputMode="decimal"
                    className="field-input"
                    placeholder="0"
                    value={minPriceInput}
                    onChange={(event) => setMinPriceInput(event.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field-label catalog-sublabel" htmlFor="max-price">Max</label>
                  <input
                    id="max-price"
                    type="text"
                    inputMode="decimal"
                    className="field-input"
                    placeholder="Any"
                    value={maxPriceInput}
                    onChange={(event) => setMaxPriceInput(event.target.value)}
                  />
                </div>
              </div>
              {priceError ? (
                <p className="field-error" role="alert">{priceError}</p>
              ) : null}
              <button type="button" className="button-secondary catalog-apply" onClick={applyPriceFilter}>
                Apply price
              </button>
            </fieldset>
          </div>

          <div className="catalog-filter-group">
            <label className="field-label" htmlFor="product-file-type">File type</label>
            <select
              id="product-file-type"
              className="field-input field-select"
              value={filters.fileType}
              onChange={(event) => updateFilters({ fileType: event.target.value })}
            >
              <option value="">All file types</option>
              {PRODUCT_FILE_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <section className="catalog-results" aria-labelledby="products-heading">
          <div className="catalog-results-bar">
            <div>
              <h2 className="catalog-results-title" id="products-heading">
                {filters.search ? `Results for “${filters.search}”` : "Products"}
              </h2>
              <p className="field-hint" aria-live="polite">{resultLabel}</p>
            </div>
            <div className="catalog-sort">
              <label className="field-label" htmlFor="product-sort">Sort by</label>
              <select
                id="product-sort"
                className="field-input field-select catalog-sort-select"
                value={filters.sort}
                onChange={(event) => updateFilters({ sort: parseSort(event.target.value) })}
              >
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadError ? (
            <div className="surface" aria-live="polite">
              <div className="form-feedback form-feedback-error" role="alert">
                {loadError}
              </div>
              <button
                type="button"
                className="button-secondary surface-action"
                onClick={() => setReloadKey((value) => value + 1)}
              >
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div className="surface loading-block" aria-live="polite">
              <span className="loading-dot" aria-hidden="true" />
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="surface empty-state">
              <p className="empty-state-title">No products found</p>
              <p className="field-hint">
                {filters.search
                  ? `No products match “${filters.search}”. Try a different keyword or adjust your filters.`
                  : hasActiveFilters
                    ? "Try adjusting your filters."
                    : "No approved products are available yet. Check back soon."}
              </p>
              {hasActiveFilters ? (
                <button type="button" className="button-secondary surface-action" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(nextPage) => {
                  const qs = buildParams({ ...filters, page: nextPage }).toString();
                  router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
                }}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
