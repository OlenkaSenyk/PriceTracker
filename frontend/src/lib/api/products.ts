import { apiFetch } from '@/lib/api/client';
import { toQuery } from '@/lib/api/to-query';
import type { Product, ProductStatus } from '@/features/products/types/product';
import type { ProductOption, ProductsOverview } from '@/features/products/types/products-overview';
import type { Paginated } from '@/lib/types/paginated';

export interface CreateProductPayload {
  url: string;
  name?: string;
  targetPrice?: number;
  refreshIntervalHours?: number;
}

export interface UpdateProductPayload {
  name?: string | null;
  targetPrice?: number | null;
  refreshIntervalHours?: number | null;
  status?: ProductStatus;
}

export function listProducts(params: {
  page: number;
  pageSize: number;
  search?: string;
}): Promise<Paginated<Product>> {
  return apiFetch<Paginated<Product>>(`/products${toQuery(params)}`);
}

export function getProductsOverview(): Promise<ProductsOverview> {
  return apiFetch<ProductsOverview>('/products/overview');
}

export function listProductOptions(): Promise<ProductOption[]> {
  return apiFetch<ProductOption[]>('/products/options');
}

export function getProduct(id: string): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`);
}

export function createProduct(input: CreateProductPayload): Promise<Product> {
  return apiFetch<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateProduct(id: string, payload: UpdateProductPayload): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id: string): Promise<void> {
  return apiFetch<void>(`/products/${id}`, { method: 'DELETE' });
}

export function refreshProduct(id: string): Promise<Product> {
  return apiFetch<Product>(`/products/${id}/refresh`, { method: 'POST' });
}
