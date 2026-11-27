import { apiFetch } from '@/lib/api/client';
import type { Product, ProductStatus } from '@/features/products/types/product';

export interface CreateProductPayload {
  url: string;
  name?: string;
  targetPrice?: number;
  refreshIntervalHours?: number;
}

export interface UpdateProductPayload {
  name?: string;
  targetPrice?: number;
  refreshIntervalHours?: number;
  status?: ProductStatus;
}

export function listProducts(): Promise<Product[]> {
  return apiFetch<Product[]>('/products');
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
