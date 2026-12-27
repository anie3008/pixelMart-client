const BENEFITS = [
  {
    title: "Secure purchases",
    description:
      "Checkout is handled through Stripe, and only paid orders unlock access to downloadable files.",
    icon: (
      <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
    ),
  },
  {
    title: "Instant digital downloads",
    description:
      "Once your payment is confirmed, your purchased files are available from My Purchases.",
    icon: (
      <>
        <path d="M12 4v11" />
        <path d="m7 11 5 5 5-5" />
        <path d="M5 20h14" />
      </>
    ),
  },
  {
    title: "Creator-friendly selling tools",
    description:
      "Sellers apply in a few steps, manage their catalog, and track sales and earnings from one dashboard.",
    icon: (
      <>
        <path d="M4 20h16" />
        <path d="M7 16V9" />
        <path d="M12 16V5" />
        <path d="M17 16v-5" />
      </>
    ),
  },
  {
    title: "Transparent product information",
    description:
      "Browse clear descriptions, tags, prices, store names, and reviews from verified buyers.",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 11v5" />
        <path d="M12 8h.01" />
      </>
    ),
  },
] as const;

export function WhyChooseSection() {
  return (
    <section className="home-section" id="why-pixelmart" aria-labelledby="why-heading">
      <div className="home-section-header">
        <div>
          <p className="home-eyebrow">Why PixelMart</p>
          <h2 className="home-section-title" id="why-heading">
            Built for straightforward digital exchange
          </h2>
          <p className="home-section-subtitle">
            Clear information for buyers, practical tools for independent creators.
          </p>
        </div>
      </div>

      <div className="benefits-grid">
        {BENEFITS.map((benefit) => (
          <article key={benefit.title} className="benefit-card">
            <span className="benefit-icon" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {benefit.icon}
              </svg>
            </span>
            <h3 className="benefit-title">{benefit.title}</h3>
            <p className="benefit-copy">{benefit.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
