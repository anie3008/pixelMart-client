import { RequireRole } from "@/components/auth/RequireRole";
import { AdminSellerApplications } from "@/features/seller-applications/AdminSellerApplications";

export default function AdminSellerApplicationsPage() {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <AdminSellerApplications />
    </RequireRole>
  );
}
