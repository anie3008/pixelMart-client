import { RequireRole } from "@/components/auth/RequireRole";
import { ProductForm } from "@/features/seller-products/ProductForm";

export default function NewSellerProductPage() {
  return (
    <RequireRole allowedRoles={["seller"]}>
      <ProductForm />
    </RequireRole>
  );
}
