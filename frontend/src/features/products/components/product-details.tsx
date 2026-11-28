'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorState } from '@/components/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PriceHistoryChart } from '@/features/price-history/components/price-history-chart';
import { PriceHistoryTable } from '@/features/price-history/components/price-history-table';
import { usePriceChart } from '@/features/price-history/hooks/use-price-history';
import type { PriceHistoryRange } from '@/features/price-history/types/price-snapshot';
import { ProductInfoCard } from '@/features/products/components/product-info-card';
import {
  useDeleteProduct,
  useProduct,
  useRefreshProduct,
} from '@/features/products/hooks/use-products';
import { confirmProductDeletion } from '@/features/products/lib/confirm-product-deletion';
import { ApiError } from '@/lib/api/client';
import { cn } from '@/lib/utils';

const RANGE_OPTIONS: { value: PriceHistoryRange; label: string }[] = [
  { value: '24h', label: '24 год' },
  { value: '7d', label: '7 днів' },
  { value: '30d', label: '30 днів' },
  { value: 'all', label: 'Весь час' },
];

export function ProductDetails({ productId }: { productId: string }) {
  const router = useRouter();
  const [range, setRange] = useState<PriceHistoryRange>('7d');
  const {
    data: product,
    error: productError,
    isPending: isProductLoading,
    refetch: refetchProduct,
  } = useProduct(productId);
  const {
    data: points,
    isError: isHistoryError,
    isLoading: isHistoryLoading,
    refetch: refetchHistory,
  } = usePriceChart(productId, range);
  const refreshProduct = useRefreshProduct();
  const deleteProduct = useDeleteProduct();
  const hasHistory = !!points && points.length > 0;

  function handleDelete() {
    if (product && confirmProductDeletion(product)) {
      deleteProduct.mutate(productId, { onSuccess: () => router.push('/products') });
    }
  }

  if (isProductLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!product) {
    return productError instanceof ApiError && productError.status === 404 ? (
      <p className="text-sm text-muted-foreground">Товар не знайдено</p>
    ) : (
      <ErrorState onRetry={() => refetchProduct()} />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/products"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" />
        Усі товари
      </Link>
      <ProductInfoCard
        product={product}
        onRefresh={() => refreshProduct.mutate(productId)}
        isRefreshing={refreshProduct.isPending}
        onDelete={handleDelete}
        isDeleting={deleteProduct.isPending}
      />
      <div className="flex flex-col gap-4">
        <Tabs value={range} onValueChange={(value) => setRange(value as PriceHistoryRange)}>
          <TabsList className="w-full sm:w-fit">
            {RANGE_OPTIONS.map((option) => (
              <TabsTrigger key={option.value} value={option.value}>
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div
            className={cn(
              'min-w-0',
              hasHistory || isHistoryLoading ? 'lg:col-span-2' : 'lg:col-span-3',
            )}
          >
            {isHistoryError && !points ? (
              <ErrorState onRetry={() => refetchHistory()} />
            ) : (
              <PriceHistoryChart
                points={points}
                currency={product.currency}
                isLoading={isHistoryLoading}
              />
            )}
          </div>
          {(isHistoryLoading || hasHistory) && (
            <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border lg:max-h-72">
              <PriceHistoryTable productId={productId} range={range} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
