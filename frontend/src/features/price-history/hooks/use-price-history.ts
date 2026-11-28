import { useQuery } from '@tanstack/react-query';
import { getPriceChart, listSnapshots } from '@/lib/api/price-history';
import type { PriceHistoryRange } from '@/features/price-history/types/price-snapshot';

const PAGE_SIZE = 5;

export function usePriceChart(productId: string, range: PriceHistoryRange) {
  return useQuery({
    queryKey: ['price-history', productId, range, 'chart'],
    queryFn: () => getPriceChart(productId, range),
  });
}

export function usePriceHistoryPage(productId: string, range: PriceHistoryRange, page: number) {
  return useQuery({
    queryKey: ['price-history', productId, range, 'page', page],
    queryFn: () => listSnapshots(productId, { range, page, pageSize: PAGE_SIZE }),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === range ? previous : undefined,
  });
}
