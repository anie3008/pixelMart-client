import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment confirmation — PixelMart",
};

export default function CheckoutSuccessPage() {
  return (
    <main className="page-container">
      <div className="checkout-result">
        <p className="home-eyebrow">Checkout</p>
        <h1 className="checkout-result-title">
          Thank you — your payment is being confirmed
        </h1>
        <p className="checkout-result-copy">
          You have been redirected back from Stripe after your payment. PixelMart
          confirms every payment on the server, so your order will be marked as
          paid once Stripe&apos;s confirmation reaches us — usually within a few
          seconds.
        </p>
        <div className="checkout-result-note" role="status">
          This redirect alone does not confirm your order. The server is the
          payment authority: your order stays pending until the payment is
          verified, and only then are the purchased items removed from your cart.
          You can safely keep browsing while this happens.
        </div>
        <div className="checkout-result-actions">
          <Link href="/products" className="button-primary">
            Continue shopping
          </Link>
          <Link href="/" className="button-secondary">
            Go to home
          </Link>
        </div>
      </div>
    </main>
  );
}
