"use client";

import { useState, type FormEvent } from "react";
import { ProductCard } from "@/features/products/ProductCard";
import { getAiRecommendations } from "@/features/ai/aiApi";
import { getErrorMessage } from "@/lib/utils";
import type { AiRecommendation } from "@/types/ai";

const EXAMPLE_PROMPTS = [
  "I need a modern SaaS dashboard UI kit.",
  "Find minimalist portfolio templates.",
  "I need social media design templates.",
  "Recommend icons and illustrations for a mobile app.",
];

const MAX_QUERY_LENGTH = 500;

export function AiRecommendationsPage() {
  const [query, setQuery] = useState("");
  const [recommendations, setRecommendations] = useState<AiRecommendation[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = async (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    if (!trimmed) {
      setError("Describe what you are looking for so we can recommend products.");
      return;
    }
    if (trimmed.length > MAX_QUERY_LENGTH) {
      setError(`Please keep your request under ${MAX_QUERY_LENGTH} characters.`);
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    setHasSearched(true);

    try {
      const result = await getAiRecommendations(trimmed);
      setRecommendations(result.data.recommendations);
      setMessage(result.message ?? "");
    } catch (err) {
      setRecommendations([]);
      setMessage("");
      setError(getErrorMessage(err, "Could not get recommendations right now. Please try again."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    await runSearch(query);
  };

  const handlePrompt = (prompt: string) => {
    setQuery(prompt);
    if (isLoading) return;
    void runSearch(prompt);
  };

  return (
    <main className="page-container">
      <div className="page-header ai-finder-header">
        <p className="home-eyebrow">AI Product Finder</p>
        <h1 className="page-title">Find the perfect digital product</h1>
        <p className="page-subtitle">
          Describe what you need in plain language, and we&apos;ll suggest real products from the PixelMart marketplace.
        </p>
      </div>

      <section className="surface ai-finder-panel" aria-labelledby="ai-finder-label">
        <form className="ai-finder-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="ai-query" id="ai-finder-label">
            What are you looking for?
          </label>
          <textarea
            id="ai-query"
            className="field-input ai-finder-input"
            placeholder="For example: I need a clean dashboard UI kit for a SaaS analytics app..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={MAX_QUERY_LENGTH}
            rows={4}
            disabled={isLoading}
          />
          <div className="ai-finder-form-footer">
            <p className="field-hint">
              {query.trim().length}/{MAX_QUERY_LENGTH} characters
            </p>
            <button type="submit" className="button-primary ai-finder-submit" disabled={isLoading}>
              {isLoading ? "Finding products..." : "Find products"}
            </button>
          </div>
        </form>

        <div className="ai-finder-prompts" aria-label="Example prompts">
          <p className="field-label">Try an example</p>
          <div className="ai-finder-prompt-list">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-prompt-chip"
                onClick={() => handlePrompt(prompt)}
                disabled={isLoading}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error ? (
        <div className="surface ai-finder-state" aria-live="polite">
          <div className="form-feedback form-feedback-error" role="alert">
            {error}
          </div>
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => void runSearch(query)}
            disabled={isLoading || !query.trim()}
          >
            Try again
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="surface loading-block ai-finder-state" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Finding products that match your needs...
        </div>
      ) : null}

      {!isLoading && !error && hasSearched ? (
        <section className="ai-finder-results" aria-labelledby="ai-results-heading">
          <div className="catalog-results-bar">
            <div>
              <h2 className="catalog-results-title" id="ai-results-heading">
                Recommended for you
              </h2>
              <p className="field-hint" aria-live="polite">
                {message || (recommendations.length === 0 ? "No matches found." : `${recommendations.length} recommendations`)}
              </p>
            </div>
          </div>

          {recommendations.length === 0 ? (
            <div className="surface empty-state">
              <p className="empty-state-title">No matching products found</p>
              <p className="field-hint">
                Try a different description, mention a product type, style, or what you plan to build.
              </p>
            </div>
          ) : (
            <div className="product-grid ai-recommendation-grid">
              {recommendations.map((item) => (
                <div key={item.productId} className="ai-recommendation-item">
                  <ProductCard product={item.product} />
                  <div className="ai-recommendation-reason">
                    <p className="ai-recommendation-reason-label">Why this matches</p>
                    <p className="ai-recommendation-reason-text">{item.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {!hasSearched && !isLoading && !error ? (
        <div className="surface empty-state ai-finder-state">
          <p className="empty-state-title">Start with what you need</p>
          <p className="field-hint">
            Mention the product type, style, platform, or goal. The more specific you are, the better the recommendations.
          </p>
        </div>
      ) : null}
    </main>
  );
}
