import { RequireRole } from "@/components/auth/RequireRole";
import { ProductForm } from "@/features/seller-products/ProductForm";

type EditSellerProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditSellerProductPage({
  params,
}: EditSellerProductPageProps) {
  const { id } = await params;
  return (
    <RequireRole allowedRoles={["seller"]}>
      <ProductForm productId={id} />
    </RequireRole>
  );
}
