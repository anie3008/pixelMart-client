"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { authClient, getUserRole } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils";
import { addCartItem } from "@/features/cart/cartApi";

type Feedback = {
  type: "success" | "error";
  message: string;
} | null;

type AddToCartButtonProps = {
  productId: string;
};

export function AddToCartButton({ productId }: AddToCartButtonProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const user = session?.user ?? null;
  const role = getUserRole(user);

  // Only buyers shop; role checks are UX only and the server enforces permissions.
  if (user && role !== "buyer") {
    return null;
  }

  const handleClick = async () => {
    if (isPending || isAdding) return;

    if (!user) {
      router.push("/login");
      return;
    }

    setIsAdding(true);
    setFeedback(null);
    try {
      await addCartItem(productId);
      setFeedback({ type: "success", message: "Added to cart." });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push("/login");
        return;
      }
      setFeedback({
        type: "error",
        message: getErrorMessage(error, "Could not add this product to your cart."),
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="add-to-cart">
      <button
        type="button"
        className="button-primary"
        onClick={() => void handleClick()}
        disabled={isPending || isAdding}
      >
        {isAdding ? "Adding..." : "Add to cart"}
      </button>
      {feedback ? (
        <p
          className={`add-to-cart-feedback add-to-cart-feedback-${feedback.type}`}
          role={feedback.type === "success" ? "status" : "alert"}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
