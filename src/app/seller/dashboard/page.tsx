import { RequireRole } from "@/components/auth/RequireRole";
import { SellerDashboard } from "@/features/seller-products/SellerDashboard";

export default function SellerDashboardPage() {
  return (
    <RequireRole allowedRoles={["seller"]}>
      <SellerDashboard />
    </RequireRole>
  );
}
