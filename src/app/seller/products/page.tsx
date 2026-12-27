import { RequireRole } from "@/components/auth/RequireRole";
import { MyProducts } from "@/features/seller-products/MyProducts";

export default function SellerProductsPage() {
  return (
    <RequireRole allowedRoles={["seller"]}>
      <MyProducts />
    </RequireRole>
  );
}
