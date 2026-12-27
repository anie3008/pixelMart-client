import { ProductDetailsContent } from "@/features/products/ProductDetailsContent";

type ProductDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { slug } = await params;
  return <ProductDetailsContent slug={slug} />;
}
