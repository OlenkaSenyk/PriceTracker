import type { Product } from '@/features/products/types/product';

export interface ProductsOverview {
  total: number;
  active: number;
  deals: { total: number; items: Product[] };
  errors: { total: number; items: Product[] };
  recent: Product[];
}

export type ProductOption = Pick<Product, 'id' | 'name' | 'url'>;
