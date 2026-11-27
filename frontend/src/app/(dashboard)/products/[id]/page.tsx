import { ProductDetails } from '@/features/products/components/product-details';

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetails productId={id} />;
}
