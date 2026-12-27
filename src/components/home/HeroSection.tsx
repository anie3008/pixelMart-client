import Link from "next/link";
import { MarketplaceSearch } from "@/features/search/MarketplaceSearch";

const ASSET_PREVIEWS = [
  { label: "Website templates", kind: "web" },
  { label: "UI kits", kind: "ui" },
  { label: "Source-code packages", kind: "code" },
  { label: "Graphics & illustrations", kind: "graphics" },
  { label: "E-books", kind: "ebook" },
  { label: "Presentation templates", kind: "slides" },
] as const;

function AssetArt({ kind }: { kind: (typeof ASSET_PREVIEWS)[number]["kind"] }) {
  switch (kind) {
    case "web":
      return (
        <div className="asset-art asset-art-web" aria-hidden="true">
          <div className="asset-browser-bar">
            <span />
            <span />
            <span />
          </div>
          <div className="asset-web-body">
            <div className="asset-web-menu" />
            <div className="asset-web-copy">
              <span className="asset-line asset-line-lg" />
              <span className="asset-line" />
              <span className="asset-button" />
            </div>
            <div className="asset-web-image" />
          </div>
        </div>
      );
    case "ui":
      return (
        <div className="asset-art asset-art-ui" aria-hidden="true">
          <div className="asset-ui-topbar" />
          <div className="asset-ui-grid">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="asset-ui-swatches">
            <span />
            <span />
            <span />
          </div>
        </div>
      );
    case "code":
      return (
        <div className="asset-art asset-art-code" aria-hidden="true">
          <div className="asset-code-line"><i className="tok-key" /><i className="tok-val" /></div>
          <div className="asset-code-line is-indent"><i className="tok-fn" /></div>
          <div className="asset-code-line is-indent"><i className="tok-str" /></div>
          <div className="asset-code-line"><i className="tok-key" /></div>
          <div className="asset-code-line"><i className="tok-fn" /><i className="tok-val" /></div>
        </div>
      );
    case "graphics":
      return (
        <div className="asset-art asset-art-graphics" aria-hidden="true">
          <span className="asset-shape-circle" />
          <span className="asset-shape-square" />
          <span className="asset-shape-arc" />
          <span className="asset-shape-dot" />
        </div>
      );
    case "ebook":
      return (
        <div className="asset-art asset-art-ebook" aria-hidden="true">
          <div className="asset-book-spine" />
          <div className="asset-book-page">
            <span className="asset-line asset-line-lg" />
            <span className="asset-line" />
            <span className="asset-line" />
            <span className="asset-line is-short" />
          </div>
        </div>
      );
    case "slides":
      return (
        <div className="asset-art asset-art-slides" aria-hidden="true">
          <div className="asset-slide-main">
            <span className="asset-line asset-line-lg" />
            <div className="asset-slide-chart">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="asset-slide-thumb" />
        </div>
      );
  }
}

export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <p className="home-eyebrow">A marketplace for digital resources</p>
        <h1 className="home-title" id="hero-heading">
          Find the digital work that moves your project forward.
        </h1>
        <p className="home-lead">
          PixelMart connects independent creators with buyers looking for ready-to-use
          templates, UI kits, source code, graphics, e-books, and presentation decks.
          Discover, purchase, and download in one place.
        </p>

        <MarketplaceSearch
          id="hero-search"
          variant="hero"
          label="What are you looking for?"
          placeholder="Search by product, tag, or creator store..."
          buttonLabel="Search"
        />

        <div className="home-actions hero-actions">
          <Link href="/products" className="button-primary hero-cta">
            Explore Products
          </Link>
          <Link href="/become-a-seller" className="button-secondary hero-cta">
            Sell on PixelMart
          </Link>
        </div>
        <p className="field-hint hero-search-hint">
          Search matches product names, descriptions, tags, and creator store names.
        </p>
      </div>

      <div className="hero-showcase" aria-label="Types of digital resources on PixelMart">
        {ASSET_PREVIEWS.map((preview, index) => (
          <div
            key={preview.kind}
            className={`asset-tile asset-tile-${index + 1}`}
          >
            <AssetArt kind={preview.kind} />
            <span className="asset-tile-label">{preview.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
