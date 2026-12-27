"use client";

import { useEffect } from "react";

type ClearCartDialogProps = {
  isClearing: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function ClearCartDialog({
  isClearing,
  error,
  onClose,
  onConfirm,
}: ClearCartDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isClearing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isClearing, onClose]);

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isClearing) {
          onClose();
        }
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-cart-title"
        aria-describedby="clear-cart-description"
      >
        <h2 className="dialog-title" id="clear-cart-title">
          Clear your cart?
        </h2>
        <p className="dialog-copy" id="clear-cart-description">
          All items will be removed from your cart. This cannot be undone.
        </p>

        {error ? (
          <div className="form-feedback form-feedback-error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="dialog-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={onClose}
            disabled={isClearing}
            autoFocus
          >
            Cancel
          </button>
          <button
            type="button"
            className="button-danger"
            onClick={onConfirm}
            disabled={isClearing}
          >
            {isClearing ? "Clearing..." : "Clear cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
