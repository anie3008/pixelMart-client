import { RequireRole } from "@/components/auth/RequireRole";
import { AdminCategories } from "@/features/categories/AdminCategories";

export default function AdminCategoriesPage() {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <AdminCategories />
    </RequireRole>
  );
}
