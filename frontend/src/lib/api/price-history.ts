import { apiFetch } from '@/lib/api/client';
import type {
  PriceHistoryRange,
  PriceSnapshot,
} from '@/features/price-history/types/price-snapshot';

export function listSnapshots(
  productId: string,
  range: PriceHistoryRange,
): Promise<PriceSnapshot[]> {
  const query = range === 'all' ? '' : `?range=${range}`;
  return apiFetch<PriceSnapshot[]>(`/products/${productId}/snapshots${query}`);
}
