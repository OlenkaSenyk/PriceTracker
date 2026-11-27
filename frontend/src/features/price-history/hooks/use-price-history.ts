import { useQuery } from '@tanstack/react-query';
import { listSnapshots } from '@/lib/api/price-history';
import type { PriceHistoryRange } from '@/features/price-history/types/price-snapshot';

export function usePriceHistory(productId: string, range: PriceHistoryRange) {
  return useQuery({
    queryKey: ['price-history', productId, range],
    queryFn: () => listSnapshots(productId, range),
  });
}
