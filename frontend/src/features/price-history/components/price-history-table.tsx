'use client';

import { ListSkeleton } from '@/components/list-skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { PriceSnapshot } from '@/features/price-history/types/price-snapshot';
import { formatDateTime, formatPrice } from '@/lib/format';

export function PriceHistoryTable({
  snapshots,
  isLoading,
}: {
  snapshots: PriceSnapshot[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return <ListSkeleton rows={3} rowClassName="h-10" />;
  }

  if (!snapshots || snapshots.length === 0) {
    return null;
  }

  const sorted = [...snapshots].sort(
    (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime(),
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Дата</TableHead>
          <TableHead>Ціна</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((snapshot) => (
          <TableRow key={snapshot.id}>
            <TableCell className="whitespace-normal text-muted-foreground">
              {formatDateTime(snapshot.checkedAt)}
            </TableCell>
            <TableCell>{formatPrice(snapshot.price, snapshot.currency)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
