import { RequireRole } from "@/components/auth/RequireRole";
import { AdminProductReview } from "@/features/admin-products/AdminProductReview";

type AdminProductReviewPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminProductReviewPage({
  params,
}: AdminProductReviewPageProps) {
  const { id } = await params;
  return (
    <RequireRole allowedRoles={["admin"]}>
      <AdminProductReview productId={id} />
    </RequireRole>
  );
}
