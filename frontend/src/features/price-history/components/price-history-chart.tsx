'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import type { PriceSnapshot } from '@/features/price-history/types/price-snapshot';
import { formatAxisPrice, formatDateTime, formatPrice, formatShortDate } from '@/lib/format';

export function PriceHistoryChart({
  snapshots,
  currency,
  isLoading,
}: {
  snapshots: PriceSnapshot[] | undefined;
  currency: string | null;
  isLoading: boolean;
}) {
  if (isLoading) {
    return <Skeleton className="h-72 w-full rounded-xl" />;
  }

  if (!snapshots || snapshots.length === 0) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-1 rounded-xl border px-4 text-center">
        <p className="text-sm font-medium">Ще немає історії цін</p>
        <p className="text-sm text-muted-foreground">
          Натисни &quot;Оновити зараз&quot;, щоб зробити перший запис
        </p>
      </div>
    );
  }

  const data = snapshots.map((snapshot) => ({
    checkedAt: snapshot.checkedAt,
    price: Number(snapshot.price),
  }));

  return (
    <div className="h-72 w-full rounded-xl border p-2 md:p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis
            dataKey="checkedAt"
            tickFormatter={formatShortDate}
            className="text-xs fill-muted-foreground"
            tickLine={false}
          />
          <YAxis
            width="auto"
            tickFormatter={formatAxisPrice}
            className="text-xs fill-muted-foreground"
            tickLine={false}
            domain={['auto', 'auto']}
          />
          <Tooltip
            labelFormatter={(value) => formatDateTime(value as string)}
            formatter={(value) => [formatPrice(Number(value), currency), 'Ціна']}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
