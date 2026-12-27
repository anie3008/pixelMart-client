import Link from "next/link";

const STEPS = [
  {
    step: "01",
    title: "Create an account",
    description: "Start with a buyer account on PixelMart.",
  },
  {
    step: "02",
    title: "Apply to sell",
    description: "Submit your store name, description, and contact information.",
  },
  {
    step: "03",
    title: "Publish after approval",
    description: "Once approved, add products with thumbnails, preview images, and downloadable files.",
  },
] as const;

export function BecomeSellerSection() {
  return (
    <section className="home-section seller-cta-section" id="become-a-seller" aria-labelledby="seller-cta-heading">
      <div className="seller-cta-panel">
        <div className="seller-cta-copy">
          <p className="home-eyebrow">For creators</p>
          <h2 className="home-section-title" id="seller-cta-heading">
            Turn your digital work into a storefront
          </h2>
          <p className="home-section-subtitle">
            Share templates, source code, graphics, and publications with buyers. PixelMart
            handles product review, checkout, and delivery of your downloadable files.
          </p>
          <Link href="/become-a-seller" className="nav-cta seller-cta-button">
            Become a Seller
          </Link>
        </div>

        <ol className="seller-steps">
          {STEPS.map((item) => (
            <li key={item.step} className="seller-step">
              <span className="seller-step-number" aria-hidden="true">
                {item.step}
              </span>
              <div>
                <h3 className="seller-step-title">{item.title}</h3>
                <p className="seller-step-copy">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
