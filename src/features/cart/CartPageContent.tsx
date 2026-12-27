"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { clearCart, getCart, removeCartItem } from "@/features/cart/cartApi";
import { ClearCartDialog } from "@/features/cart/ClearCartDialog";
import { createCheckoutOrder, createCheckoutSession } from "@/features/checkout/checkoutApi";
import { formatPrice, getErrorMessage } from "@/lib/utils";
import type { Cart, CartItem, CartProductSummary } from "@/types/cart";

type Feedback = {
  type: "success" | "error";
  message: string;
} | null;

function hasDiscount(product: CartProductSummary): boolean {
  return (
    typeof product.discountPrice === "number" && product.discountPrice < product.price
  );
}

function displayPrice(product: CartProductSummary): number {
  return hasDiscount(product) ? product.discountPrice! : product.price;
}

function availableProduct(item: CartItem): CartProductSummary | null {
  return item.product && item.product.isAvailable ? item.product : null;
}

function CartThumb({ product, title }: { product: CartProductSummary | null; title: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(product?.thumbnail.url) && !imageFailed;

  return (
    <div className="cart-item-thumb">
      {product && showImage ? (
        <Image
          src={product.thumbnail.url}
          alt={product.thumbnail.name || title}
          fill
          sizes="88px"
          className="cart-item-image"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className="cart-item-thumb-fallback" aria-hidden="true">
          PixelMart
        </span>
      )}
    </div>
  );
}

export function CartPageContent() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [clearError, setClearError] = useState("");
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Reused across checkout retries so a failed session call does not create a
  // second pending order. Reset whenever the cart is reloaded or changed.
  const orderIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError("");
    orderIdRef.current = null;

    (async () => {
      try {
        const { data } = await getCart();
        if (active) setCart(data);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }
        setLoadError(getErrorMessage(error, "Could not load your cart."));
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadKey, router]);

  const items = cart?.items ?? [];
  const products = items.map(availableProduct).filter(
    (product): product is CartProductSummary => product !== null,
  );
  const hasUnavailable = products.length !== items.length;
  const subtotal = products.reduce((sum, product) => sum + displayPrice(product), 0);
  const itemCountLabel =
    items.length === 1 ? "1 item" : `${items.length} items`;

  const handleRemove = async (item: CartItem) => {
    if (removingId) return;
    setRemovingId(item.productId);
    setFeedback(null);
    setCheckoutError("");

    try {
      const { data, message } = await removeCartItem(item.productId);
      setCart(data);
      orderIdRef.current = null;
      setFeedback({ type: "success", message: message || "Item removed from cart." });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      if (error instanceof ApiError && error.status === 404) {
        setReloadKey((value) => value + 1);
        setFeedback({ type: "success", message: "Item is no longer in your cart." });
        return;
      }
      setFeedback({
        type: "error",
        message: getErrorMessage(error, "Could not remove this item from your cart."),
      });
    } finally {
      setRemovingId(null);
    }
  };

  const handleClear = async () => {
    if (isClearing) return;
    setIsClearing(true);
    setClearError("");

    try {
      const { data, message } = await clearCart();
      setCart(data);
      orderIdRef.current = null;
      setIsClearDialogOpen(false);
      setFeedback({ type: "success", message: message || "Cart cleared." });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setClearError(getErrorMessage(error, "Could not clear your cart."));
    } finally {
      setIsClearing(false);
    }
  };

  const handleCheckout = async () => {
    if (isCheckingOut || hasUnavailable) return;
    setIsCheckingOut(true);
    setCheckoutError("");

    try {
      let orderId = orderIdRef.current;
      if (!orderId) {
        const { data: order } = await createCheckoutOrder();
        orderId = order.id;
        orderIdRef.current = orderId;
      }

      const { data: checkoutSession } = await createCheckoutSession(orderId);

      // The cart is intentionally left as-is: the backend webhook clears the
      // purchased items only after the server confirms the payment.
      window.location.assign(checkoutSession.checkoutUrl);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      // Order-level rejections need a fresh checkout; transient failures keep
      // the order so a retry does not create a duplicate pending order.
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        orderIdRef.current = null;
      }
      setCheckoutError(
        getErrorMessage(error, "Could not start checkout. Please try again."),
      );
      setIsCheckingOut(false);
    }
  };

  if (isLoading) {
    return (
      <main className="page-container">
        <div className="page-header">
          <p className="home-eyebrow">Cart</p>
          <h1 className="page-title">Your cart</h1>
        </div>
        <div className="surface loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading your cart...
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="page-container">
        <div className="page-header">
          <p className="home-eyebrow">Cart</p>
          <h1 className="page-title">Your cart</h1>
        </div>
        <div className="surface">
          <div className="form-feedback form-feedback-error" role="alert">
            {loadError}
          </div>
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => {
              setFeedback(null);
              setReloadKey((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="page-header">
        <p className="home-eyebrow">Cart</p>
        <h1 className="page-title">Your cart</h1>
        <p className="page-subtitle">
          Review your items before checkout. Prices and availability are
          re-confirmed by the server when you order.
        </p>
      </div>

      {feedback ? (
        <div
          className={`page-feedback form-feedback form-feedback-${feedback.type}`}
          role={feedback.type === "success" ? "status" : "alert"}
        >
          {feedback.message}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="surface empty-state">
          <p className="empty-state-title">Your cart is empty</p>
          <p className="field-hint">
            Browse the marketplace to find digital products you like.
          </p>
          <Link href="/products" className="button-secondary surface-action">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="surface" aria-labelledby="cart-items-heading">
            <div className="surface-header">
              <div>
                <h2 className="surface-title" id="cart-items-heading">
                  Cart items
                </h2>
                <p className="field-hint">{itemCountLabel}</p>
              </div>
              <button
                type="button"
                className="table-view-danger"
                onClick={() => {
                  setClearError("");
                  setIsClearDialogOpen(true);
                }}
              >
                Clear cart
              </button>
            </div>

            <ul className="cart-list">
              {items.map((item) => {
                const product = item.product;
                const isAvailable = Boolean(product?.isAvailable);
                const isRemoving = removingId === item.productId;

                return (
                  <li key={item.productId} className="cart-item">
                    <CartThumb
                      product={product}
                      title={product?.title ?? "Cart product"}
                    />

                    <div className="cart-item-info">
                      {product ? (
                        <Link
                          href={`/products/${encodeURIComponent(product.slug)}`}
                          className="cart-item-title"
                        >
                          {product.title}
                        </Link>
                      ) : (
                        <span className="cart-item-title cart-item-title-muted">
                          Product no longer available
                        </span>
                      )}

                      <span className="cart-item-seller">
                        {product?.seller?.storeName
                          ? `By ${product.seller.storeName}`
                          : "Seller unavailable"}
                      </span>

                      <div className="cart-item-meta">
                        <span
                          className={`status-badge ${
                            isAvailable
                              ? "status-badge-approved"
                              : "status-badge-unavailable"
                          }`}
                        >
                          {isAvailable ? "Available" : "Unavailable"}
                        </span>
                        {!isAvailable ? (
                          <span className="field-hint">
                            {product
                              ? "No longer available for purchase."
                              : "This product has been removed."}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="cart-item-side">
                      <div className="cart-item-price tabular-nums">
                        {product ? formatPrice(displayPrice(product), product.currency) : "—"}
                        {product && hasDiscount(product) ? (
                          <span className="cart-item-price-original">
                            {formatPrice(product.price, product.currency)}
                          </span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="table-view-danger"
                        onClick={() => void handleRemove(item)}
                        disabled={removingId !== null}
                      >
                        {isRemoving ? "Removing..." : "Remove"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="surface cart-summary" aria-labelledby="cart-summary-heading">
            <h2 className="surface-title" id="cart-summary-heading">
              Order summary
            </h2>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>

            {hasUnavailable ? (
              <p className="field-hint">
                Unavailable items are excluded from the total. Remove them to
                continue to checkout.
              </p>
            ) : null}

            <div className="cart-summary-row cart-summary-total">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>

            {checkoutError ? (
              <div className="form-feedback form-feedback-error" role="alert">
                {checkoutError}
              </div>
            ) : null}

            <div className="cart-summary-actions">
              <button
                type="button"
                className="button-primary"
                onClick={() => void handleCheckout()}
                disabled={isCheckingOut || hasUnavailable}
              >
                {isCheckingOut ? "Redirecting to payment..." : "Proceed to checkout"}
              </button>
              <p className="field-hint">
                Payment happens on Stripe&apos;s secure page. Your cart is
                cleared by the server only after your payment is confirmed.
              </p>
            </div>
          </aside>
        </div>
      )}

      {isClearDialogOpen ? (
        <ClearCartDialog
          isClearing={isClearing}
          error={clearError}
          onClose={() => {
            if (!isClearing) setIsClearDialogOpen(false);
          }}
          onConfirm={() => void handleClear()}
        />
      ) : null}
    </main>
  );
}
