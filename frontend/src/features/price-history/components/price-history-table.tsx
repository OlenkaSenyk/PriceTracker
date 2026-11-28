'use client';

import { ErrorState } from '@/components/error-state';
import { ListSkeleton } from '@/components/list-skeleton';
import { Pagination } from '@/components/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePriceHistoryPage } from '@/features/price-history/hooks/use-price-history';
import type { PriceHistoryRange } from '@/features/price-history/types/price-snapshot';
import { usePage } from '@/hooks/use-page';
import { formatCompactDateTime, formatPrice } from '@/lib/format';

export function PriceHistoryTable({
  productId,
  range,
}: {
  productId: string;
  range: PriceHistoryRange;
}) {
  const [page, setPage] = usePage(range);
  const { data, isPending, isPlaceholderData, refetch } = usePriceHistoryPage(
    productId,
    range,
    page,
  );

  if (isPending) {
    return <ListSkeleton rows={3} rowClassName="h-10" />;
  }

  if (!data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (data.total === 0) {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Дата</TableHead>
              <TableHead>Ціна</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((snapshot) => (
              <TableRow key={snapshot.id}>
                <TableCell className="text-muted-foreground">
                  {formatCompactDateTime(snapshot.checkedAt)}
                </TableCell>
                <TableCell>{formatPrice(snapshot.price, snapshot.currency)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination
        data={data}
        isPending={isPlaceholderData}
        onPageChange={setPage}
        className="border-t p-2"
      />
    </div>
  );
}
