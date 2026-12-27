import { RequireRole } from "@/components/auth/RequireRole";
import { MyPurchases } from "@/features/purchases/MyPurchases";

export default function MyPurchasesPage() {
  return (
    <RequireRole allowedRoles={["buyer"]}>
      <MyPurchases />
    </RequireRole>
  );
}
