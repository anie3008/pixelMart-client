import { RequireRole } from "@/components/auth/RequireRole";
import { BecomeSellerPageContent } from "@/features/seller-applications/BecomeSellerPageContent";

export default function BecomeSellerPage() {
  return (
    <RequireRole allowedRoles={["buyer"]}>
      <BecomeSellerPageContent />
    </RequireRole>
  );
}
