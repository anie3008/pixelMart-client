"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ApiError } from "@/lib/api";
import { formatDate, getErrorMessage } from "@/lib/utils";
import {
  getMySellerApplication,
  submitSellerApplication,
} from "@/features/seller-applications/sellerApplicationApi";
import type { SellerApplication } from "@/types/sellerApplication";

const statusMessages: Record<SellerApplication["status"], string> = {
  pending:
    "Your application is waiting for an Admin review. You cannot submit another application while it is pending.",
  approved:
    "Your application was approved and your account now has the Seller role.",
  rejected:
    "Your application was not approved. Your account remains a Buyer, and you cannot submit another application.",
};

export function BecomeSellerPageContent() {
  const [application, setApplication] = useState<SellerApplication | null | undefined>(undefined);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadApplication = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await getMySellerApplication();
      setApplication(data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setApplication(null);
      } else {
        setLoadError(getErrorMessage(error, "Could not load your seller application."));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    setSuccessMessage("");

    const trimmedName = storeName.trim();
    const trimmedDescription = storeDescription.trim();
    const trimmedContact = contactInfo.trim();

    if (!trimmedName || !trimmedDescription || !trimmedContact) {
      setSubmitError("Please fill in store name, store description, and contact information.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, message } = await submitSellerApplication({
        storeName: trimmedName,
        storeDescription: trimmedDescription,
        contactInfo: trimmedContact,
      });
      setApplication(data);
      setSuccessMessage(message || "Seller application submitted successfully.");
      setStoreName("");
      setStoreDescription("");
      setContactInfo("");
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Could not submit your application. Please try again."));
      if (error instanceof ApiError && error.status === 409) {
        void loadApplication();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <h1 className="page-title">Become a Seller</h1>
        <p className="page-subtitle">
          Tell us about your store so an Admin can review your request to sell on PixelMart.
        </p>
      </div>

      {successMessage ? (
        <div className="form-feedback form-feedback-success page-feedback" role="status" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      {loadError ? (
        <section className="surface" aria-live="polite">
          <div className="form-feedback form-feedback-error" role="alert">
            {loadError}
          </div>
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => void loadApplication()}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Try again"}
          </button>
        </section>
      ) : isLoading || application === undefined ? (
        <section className="surface loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading your application...
        </section>
      ) : application ? (
        <section className="surface" aria-labelledby="application-status-heading">
          <div className="surface-header">
            <div>
              <h2 className="surface-title" id="application-status-heading">
                {application.storeName}
              </h2>
              <p className="field-hint">
                Submitted {formatDate(application.createdAt)}
              </p>
            </div>
            <StatusBadge status={application.status} />
          </div>

          <p className="surface-copy">{statusMessages[application.status]}</p>

          {application.reviewNote ? (
            <div className="detail-note">
              <p className="field-label">Review note</p>
              <p className="surface-copy">{application.reviewNote}</p>
            </div>
          ) : null}

          <dl className="detail-grid">
            <div>
              <dt>Store description</dt>
              <dd>{application.storeDescription}</dd>
            </div>
            <div>
              <dt>Contact information</dt>
              <dd>{application.contactInfo}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <section className="surface" aria-labelledby="seller-form-heading">
          <div className="surface-header">
            <div>
              <h2 className="surface-title" id="seller-form-heading">
                Seller application
              </h2>
              <p className="field-hint">
                All fields are required. Submitting creates a pending application; it does not grant Seller permissions until an Admin approves it.
              </p>
            </div>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {submitError ? (
              <div className="form-feedback form-feedback-error" role="alert">
                {submitError}
              </div>
            ) : null}

            <div className="field">
              <label className="field-label" htmlFor="storeName">
                Store name
              </label>
              <input
                id="storeName"
                name="storeName"
                type="text"
                className="field-input"
                placeholder="Your store name"
                value={storeName}
                onChange={(event) => setStoreName(event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="storeDescription">
                Store description
              </label>
              <textarea
                id="storeDescription"
                name="storeDescription"
                className="field-input field-textarea"
                placeholder="Describe what you plan to sell"
                rows={4}
                value={storeDescription}
                onChange={(event) => setStoreDescription(event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="contactInfo">
                Contact information
              </label>
              <textarea
                id="contactInfo"
                name="contactInfo"
                className="field-input field-textarea"
                placeholder="Email, phone, or other contact details"
                rows={3}
                value={contactInfo}
                onChange={(event) => setContactInfo(event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <button type="submit" className="button-primary" disabled={isSubmitting}>
              {isSubmitting ? "Submitting application..." : "Submit application"}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
