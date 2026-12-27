import Link from "next/link";
import { FOOTER_CONTACT_LINKS, FOOTER_SOCIAL_LINKS } from "@/lib/constants";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/customer/my-purchases", label: "My Purchases" },
] as const;

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <Link href="/" className="brand" aria-label="PixelMart home">
              <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </span>
              <span>PixelMart</span>
            </Link>
            <p className="site-footer-description">
              A marketplace for digital resources made by independent creators. Discover,
              purchase, and download templates, code, graphics, and publications.
            </p>
          </div>

          <nav className="site-footer-column" aria-labelledby="footer-quick-heading">
            <h2 className="site-footer-heading" id="footer-quick-heading">
              Quick links
            </h2>
            <ul className="site-footer-list">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer-column" aria-labelledby="footer-contact-heading">
            <h2 className="site-footer-heading" id="footer-contact-heading">
              Contact &amp; social
            </h2>
            {FOOTER_CONTACT_LINKS.length > 0 || FOOTER_SOCIAL_LINKS.length > 0 ? (
              <ul className="site-footer-list">
                {FOOTER_CONTACT_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="site-footer-link">
                      {link.label}
                    </a>
                  </li>
                ))}
                {FOOTER_SOCIAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="site-footer-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="site-footer-note">
                Contact and social channels will be listed here once configured.
              </p>
            )}
          </div>

          <nav className="site-footer-column" aria-labelledby="footer-legal-heading">
            <h2 className="site-footer-heading" id="footer-legal-heading">
              Legal
            </h2>
            <ul className="site-footer-list">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="site-footer-bottom">
          <p>© {year} PixelMart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
