"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { formatDate, getErrorMessage } from "@/lib/utils";
import { listSellerApplications } from "@/features/seller-applications/sellerApplicationApi";
import { ApplicationDetails } from "@/features/seller-applications/ApplicationDetails";
import type {
  SellerApplication,
  SellerApplicationFilter,
} from "@/types/sellerApplication";

const filters: { value: SellerApplicationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function shortUserId(userId: string): string {
  return userId.length > 12 ? `${userId.slice(0, 8)}...` : userId;
}

export function AdminSellerApplications() {
  const router = useRouter();
  const { refetch } = authClient.useSession();

  const [filter, setFilter] = useState<SellerApplicationFilter>("all");
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadApplications = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await listSellerApplications(filter);
      setApplications(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, "Could not load seller applications."));
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const handleActionComplete = useCallback(
    (message: string) => {
      setSuccessMessage(message);
      void loadApplications();
      void refetch();
      router.refresh();
    },
    [loadApplications, refetch, router],
  );

  return (
    <main className="page-container">
      <div className="page-header">
        <h1 className="page-title">Seller applications</h1>
        <p className="page-subtitle">
          Review store requests and approve or reject pending applications.
        </p>
      </div>

      {successMessage ? (
        <div className="form-feedback form-feedback-success page-feedback" role="status" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      <div className="admin-layout">
        <section className="surface" aria-labelledby="applications-table-heading">
          <div className="surface-header">
            <h2 className="surface-title" id="applications-table-heading">
              Applications
            </h2>
            <div className="filter-bar" role="group" aria-label="Filter applications by status">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`filter-chip ${filter === item.value ? "is-active" : ""}`}
                  aria-pressed={filter === item.value}
                  onClick={() => {
                    setSuccessMessage("");
                    setFilter(item.value);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loadError ? (
            <div>
              <div className="form-feedback form-feedback-error" role="alert">
                {loadError}
              </div>
              <button
                type="button"
                className="button-secondary surface-action"
                onClick={() => void loadApplications()}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Try again"}
              </button>
            </div>
          ) : isLoading ? (
            <div className="loading-block" aria-live="polite">
              <span className="loading-dot" aria-hidden="true" />
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <p>No applications match this filter.</p>
              <p className="field-hint">
                Choose another status or check back later for new submissions.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <caption className="visually-hidden">Seller applications</caption>
                <thead>
                  <tr>
                    <th scope="col">Store name</th>
                    <th scope="col">Applicant</th>
                    <th scope="col">Submitted</th>
                    <th scope="col">Status</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr
                      key={application.id}
                      className={selectedId === application.id ? "is-selected" : undefined}
                    >
                      <td className="table-primary">{application.storeName}</td>
                      <td>
                        <span title={application.userId}>
                          {shortUserId(application.userId)}
                        </span>
                      </td>
                      <td className="tabular-nums">{formatDate(application.createdAt)}</td>
                      <td>
                        <StatusBadge status={application.status} />
                      </td>
                      <td className="table-action">
                        <button
                          type="button"
                          className="nav-link table-view"
                          onClick={() => setSelectedId(application.id)}
                          aria-label={`View application for ${application.storeName}`}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedId ? (
          <ApplicationDetails
            applicationId={selectedId}
            onClose={() => setSelectedId(null)}
            onActionComplete={handleActionComplete}
            onRefreshList={() => void loadApplications()}
          />
        ) : null}
      </div>
    </main>
  );
}
