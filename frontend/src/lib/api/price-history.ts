import { apiFetch } from '@/lib/api/client';
import { toQuery } from '@/lib/api/to-query';
import type {
  ChartPoint,
  PriceHistoryRange,
  PriceSnapshot,
} from '@/features/price-history/types/price-snapshot';
import type { Paginated } from '@/lib/types/paginated';

export function listSnapshots(
  productId: string,
  params: { range: PriceHistoryRange; page: number; pageSize: number },
): Promise<Paginated<PriceSnapshot>> {
  return apiFetch<Paginated<PriceSnapshot>>(`/products/${productId}/snapshots${toQuery(params)}`);
}

export function getPriceChart(productId: string, range: PriceHistoryRange): Promise<ChartPoint[]> {
  return apiFetch<ChartPoint[]>(`/products/${productId}/snapshots/chart${toQuery({ range })}`);
}
