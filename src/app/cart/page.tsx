import { RequireRole } from "@/components/auth/RequireRole";
import { CartPageContent } from "@/features/cart/CartPageContent";

export default function CartPage() {
  return (
    <RequireRole allowedRoles={["buyer"]}>
      <CartPageContent />
    </RequireRole>
  );
}
