import { RequireRole } from "@/components/auth/RequireRole";
import { AdminProducts } from "@/features/admin-products/AdminProducts";

export default function AdminProductsPage() {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <AdminProducts />
    </RequireRole>
  );
}
