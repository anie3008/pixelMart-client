"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ApiError } from "@/lib/api";
import { formatDate, getErrorMessage } from "@/lib/utils";
import {
  approveSellerApplication,
  getSellerApplicationById,
  rejectSellerApplication,
} from "@/features/seller-applications/sellerApplicationApi";
import type { SellerApplication } from "@/types/sellerApplication";

type ApplicationDetailsProps = {
  applicationId: string;
  onClose: () => void;
  onActionComplete: (message: string) => void;
  onRefreshList: () => void;
};

type ActionMode = "idle" | "approve" | "reject";

export function ApplicationDetails({
  applicationId,
  onClose,
  onActionComplete,
  onRefreshList,
}: ApplicationDetailsProps) {
  const [detail, setDetail] = useState<SellerApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isActing, setIsActing] = useState(false);
  const [mode, setMode] = useState<ActionMode>("idle");
  const [reviewNote, setReviewNote] = useState("");

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await getSellerApplicationById(applicationId);
      setDetail(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, "Could not load application details."));
    } finally {
      setIsLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    setMode("idle");
    setReviewNote("");
    setActionError("");
    void loadDetail();
  }, [loadDetail]);

  const handleActionError = (error: unknown) => {
    setActionError(getErrorMessage(error, "Could not update this application."));
    if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
      void loadDetail();
      onRefreshList();
    }
  };

  const handleApprove = async () => {
    setActionError("");
    setIsActing(true);
    try {
      const { data, message } = await approveSellerApplication(applicationId);
      setDetail(data);
      setMode("idle");
      onActionComplete(message || "Application approved.");
    } catch (error) {
      handleActionError(error);
    } finally {
      setIsActing(false);
    }
  };

  const handleReject = async () => {
    setActionError("");
    setIsActing(true);
    try {
      const { data, message } = await rejectSellerApplication(
        applicationId,
        reviewNote.trim() || undefined,
      );
      setDetail(data);
      setMode("idle");
      setReviewNote("");
      onActionComplete(message || "Application rejected.");
    } catch (error) {
      handleActionError(error);
    } finally {
      setIsActing(false);
    }
  };

  return (
    <aside className="surface details-panel" aria-labelledby="application-details-heading">
      <div className="surface-header">
        <h2 className="surface-title" id="application-details-heading">
          Application details
        </h2>
        <button
          type="button"
          className="nav-button"
          onClick={onClose}
          aria-label="Close application details"
        >
          Close
        </button>
      </div>

      {isLoading ? (
        <div className="loading-block" aria-live="polite">
          <span className="loading-dot" aria-hidden="true" />
          Loading details...
        </div>
      ) : loadError || !detail ? (
        <div>
          <div className="form-feedback form-feedback-error" role="alert">
            {loadError || "Application not found."}
          </div>
          <button
            type="button"
            className="button-secondary surface-action"
            onClick={() => void loadDetail()}
            disabled={isLoading}
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="details-content">
          <div className="details-title-row">
            <h3 className="detail-store-name">{detail.storeName}</h3>
            <StatusBadge status={detail.status} />
          </div>

          <p className="field-hint">Submitted {formatDate(detail.createdAt)}</p>

          {actionError ? (
            <div className="form-feedback form-feedback-error" role="alert">
              {actionError}
            </div>
          ) : null}

          <dl className="detail-grid">
            <div>
              <dt>Applicant ID</dt>
              <dd className="detail-mono">{detail.userId}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd className="tabular-nums">{formatDate(detail.updatedAt)}</dd>
            </div>
            <div>
              <dt>Store description</dt>
              <dd>{detail.storeDescription}</dd>
            </div>
            <div>
              <dt>Contact information</dt>
              <dd>{detail.contactInfo}</dd>
            </div>
            {detail.reviewNote ? (
              <div>
                <dt>Review note</dt>
                <dd>{detail.reviewNote}</dd>
              </div>
            ) : null}
            {detail.reviewedBy ? (
              <div>
                <dt>Reviewed by</dt>
                <dd className="detail-mono">{detail.reviewedBy}</dd>
              </div>
            ) : null}
          </dl>

          {detail.status === "pending" ? (
            <div className="details-actions">
              {mode === "idle" ? (
                <>
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => {
                      setActionError("");
                      setMode("approve");
                    }}
                    disabled={isActing}
                  >
                    Approve application
                  </button>
                  <button
                    type="button"
                    className="button-danger"
                    onClick={() => {
                      setActionError("");
                      setMode("reject");
                    }}
                    disabled={isActing}
                  >
                    Reject application
                  </button>
                </>
              ) : null}

              {mode === "approve" ? (
                <div className="confirm-block">
                  <p className="surface-copy">
                    Approving changes the applicant&apos;s role to Seller. Continue?
                  </p>
                  <div className="action-row">
                    <button
                      type="button"
                      className="button-primary"
                      onClick={() => void handleApprove()}
                      disabled={isActing}
                    >
                      {isActing ? "Approving..." : "Confirm approval"}
                    </button>
                    <button
                      type="button"
                      className="button-secondary"
                      onClick={() => setMode("idle")}
                      disabled={isActing}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {mode === "reject" ? (
                <div className="confirm-block">
                  <div className="field">
                    <label className="field-label" htmlFor="reviewNote">
                      Review note (optional)
                    </label>
                    <textarea
                      id="reviewNote"
                      name="reviewNote"
                      className="field-input field-textarea"
                      rows={3}
                      placeholder="Explain why the application was rejected"
                      value={reviewNote}
                      onChange={(event) => setReviewNote(event.target.value)}
                      disabled={isActing}
                    />
                  </div>
                  <div className="action-row">
                    <button
                      type="button"
                      className="button-danger"
                      onClick={() => void handleReject()}
                      disabled={isActing}
                    >
                      {isActing ? "Rejecting..." : "Confirm rejection"}
                    </button>
                    <button
                      type="button"
                      className="button-secondary"
                      onClick={() => {
                        setMode("idle");
                        setReviewNote("");
                      }}
                      disabled={isActing}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </aside>
  );
}
