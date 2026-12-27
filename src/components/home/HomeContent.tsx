"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export function HomeContent() {
  const { data: session, isPending } = authClient.useSession();
  const name = session?.user?.name?.trim();

  return (
    <main className="home-page">
      <p className="home-eyebrow">Digital marketplace</p>
      <h1 className="home-title">
        {session?.user
          ? `Welcome${name ? `, ${name}` : ""}.`
          : "A place for digital work to change hands."}
      </h1>
      <p className="home-lead">
        {session?.user
          ? "Your account is signed in. Marketplace, seller, and admin features will appear here as they are built."
          : "PixelMart connects independent creators with people who need quality digital products. Browse, buy, and download in one place."}
      </p>

      <div className="home-actions">
        {isPending ? (
          <span className="field-hint" aria-live="polite">
            Checking your session...
          </span>
        ) : session?.user ? (
          <Link href="/" className="button-secondary">
            Marketplace coming soon
          </Link>
        ) : (
          <>
            <Link href="/register" className="nav-cta">
              Create account
            </Link>
            <Link href="/login" className="button-secondary">
              Log in
            </Link>
          </>
        )}
      </div>

      <p className="home-note">
        {session?.user
          ? `Signed in as ${session.user.email}.`
          : "Creators can apply to sell after creating a buyer account."}
      </p>
    </main>
  );
}
