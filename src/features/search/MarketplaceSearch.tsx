"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type MarketplaceSearchProps = {
  id: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  buttonLabel?: string;
  showButton?: boolean;
  variant?: "hero" | "filter";
};

export function MarketplaceSearch({
  id,
  value,
  onChange,
  onSubmit,
  placeholder = "Search templates, UI kits, code, e-books...",
  label = "Search digital products",
  hint,
  buttonLabel = "Search",
  showButton = true,
  variant = "filter",
}: MarketplaceSearchProps) {
  const router = useRouter();
  const [internalValue, setInternalValue] = useState("");
  const isControlled = value !== undefined;
  const query = isControlled ? value : internalValue;

  const updateValue = (next: string) => {
    if (isControlled) {
      onChange?.(next);
    } else {
      setInternalValue(next);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (onSubmit) {
      onSubmit(trimmed);
      return;
    }
    router.push(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products");
  };

  return (
    <form
      className={`marketplace-search marketplace-search-${variant}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="marketplace-search-row">
        <input
          id={id}
          type="search"
          className="field-input marketplace-search-input"
          placeholder={placeholder}
          value={query}
          onChange={(event) => updateValue(event.target.value)}
          autoComplete="off"
        />
        {showButton ? (
          <button type="submit" className="nav-cta marketplace-search-button">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span>{buttonLabel}</span>
          </button>
        ) : null}
      </div>
      {hint ? <p className="field-hint">{hint}</p> : null}
    </form>
  );
}
