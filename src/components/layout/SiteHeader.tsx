"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient, getUserRole, type UserRole } from "@/lib/auth-client";

const roleActions = {
  buyer: { href: "/dashboard", label: "Dashboard" },
  seller: { href: "/seller/dashboard", label: "Seller dashboard" },
  admin: { href: "/admin/seller-applications", label: "Applications" },
} as const;

const roleLinks: Record<UserRole, { href: string; label: string }[]> = {
  buyer: [
    { href: "/cart", label: "Cart" },
    { href: "/customer/my-purchases", label: "My Purchases" },
    { href: "/become-a-seller", label: "Become a Seller" },
  ],
  seller: [
    { href: "/seller/products", label: "My Products" },
    { href: "/seller/products/new", label: "Add Product" },
  ],
  admin: [
    { href: "/admin/products", label: "Products" },
    { href: "/admin/categories", label: "Categories" },
  ],
};

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const user = session?.user ?? null;
  const role = getUserRole(user);
  const roleAction = roleActions[role];
  const userLabel = user?.name || user?.email || null;
  const isNavActive = (href: string) =>
    pathname === href ||
    (href === "/seller/products" &&
      pathname.startsWith("/seller/products/") &&
      pathname !== "/seller/products/new") ||
    (href === "/admin/products" && pathname.startsWith("/admin/products/"));

  return (
    <header className="site-header">
      <div className="site-header-inner">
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

        <nav className="nav" aria-label="Primary">
          <Link
            href="/products"
            className={`nav-link ${pathname === "/products" || pathname.startsWith("/products/") ? "nav-link-active" : ""}`}
          >
            Marketplace
          </Link>
          <Link
            href="/ai-recommendations"
            className={`nav-link ${pathname === "/ai-recommendations" ? "nav-link-active" : ""}`}
          >
            AI Finder
          </Link>

          {isPending ? (
            <span className="nav-link" aria-live="polite">
              Checking session...
            </span>
          ) : user ? (
            <div className="nav-auth">
              <Link
                href={roleAction.href}
                className={`nav-link ${pathname === roleAction.href ? "nav-link-active" : ""}`}
              >
                {roleAction.label}
              </Link>
              {roleLinks[role].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${isNavActive(link.href) ? "nav-link-active" : ""}`}
                >
                  {link.label}
                </Link>
              ))}
              <span className="nav-user" title={userLabel ?? undefined}>
                <span className="nav-user-name">{userLabel}</span>
                <span className="nav-role">{role}</span>
              </span>
              <button
                type="button"
                className="nav-button"
                onClick={handleSignOut}
                disabled={isSigningOut}
              >
                {isSigningOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <Link
                href="/login"
                className={`nav-link ${pathname === "/login" ? "nav-link-active" : ""}`}
              >
                Log in
              </Link>
              <Link href="/register" className="nav-cta">
                Create account
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
