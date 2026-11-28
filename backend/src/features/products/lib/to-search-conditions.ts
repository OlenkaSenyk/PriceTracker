import { ILike, type FindOptionsWhere } from 'typeorm';
import type { Product } from '@/features/products/entities/product.entity.js';

const SEARCHED_FIELDS = ['name', 'url', 'sourceDomain'] as const;

export function toSearchConditions(userId: string, search?: string): FindOptionsWhere<Product>[] {
  const text = search?.trim();
  if (!text) {
    return [{ userId }];
  }
  const pattern = `%${text.replace(/[\\%_]/g, '\\$&')}%`;
  return SEARCHED_FIELDS.map((field) => ({ userId, [field]: ILike(pattern) }));
}
