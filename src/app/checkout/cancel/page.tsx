import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Checkout cancelled — PixelMart",
};

export default function CheckoutCancelPage() {
  return (
    <main className="page-container">
      <div className="checkout-result">
        <p className="home-eyebrow">Checkout</p>
        <h1 className="checkout-result-title">Checkout cancelled</h1>
        <p className="checkout-result-copy">
          No payment was taken and your cart is unchanged. You can return to
          your cart whenever you are ready to try again.
        </p>
        <div className="checkout-result-actions">
          <Link href="/cart" className="button-primary">
            Back to cart
          </Link>
          <Link href="/products" className="button-secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
