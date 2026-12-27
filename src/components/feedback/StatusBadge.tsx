import type { SellerApplicationStatus } from "@/types/sellerApplication";

const labels: Record<SellerApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <span className={`status-badge status-badge-${status}`}>
      {labels[status] ?? status}
    </span>
  );
}
