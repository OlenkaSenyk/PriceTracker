import type { Product } from '@/features/products/types/product';

export function confirmProductDeletion(product: Pick<Product, 'name' | 'sourceDomain'>) {
  return confirm(`Видалити "${product.name ?? product.sourceDomain}"?`);
}
