'use client';

import { AlertTriangle, Package, PlayCircle, Tag } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/empty-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/features/dashboard/components/stat-card';
import { ProductStatusBadge } from '@/features/products/components/product-status-badge';
import { useProductsOverview } from '@/features/products/hooks/use-products';
import type { Product } from '@/features/products/types/product';
import type { ProductsOverview } from '@/features/products/types/products-overview';
import { formatDateTime, formatPrice } from '@/lib/format';

const EMPTY_OVERVIEW: ProductsOverview = {
  total: 0,
  active: 0,
  deals: { total: 0, items: [] },
  errors: { total: 0, items: [] },
  recent: [],
};

function ProductRow({ product, children }: { product: Product; children: React.ReactNode }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="flex items-center justify-between gap-2 rounded-lg border p-3 hover:bg-muted/50"
    >
      {children}
    </Link>
  );
}

export function DashboardOverview() {
  const { data, isLoading } = useProductsOverview();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { total, active, deals, errors, recent } = data ?? EMPTY_OVERVIEW;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Всього товарів" value={total} icon={Package} />
        <StatCard label="Активні" value={active} icon={PlayCircle} tone="success" />
        <StatCard label="Знижки зараз" value={deals.total} icon={Tag} tone="warning" />
        <StatCard
          label="Потребують уваги"
          value={errors.total}
          icon={AlertTriangle}
          tone="danger"
        />
      </div>

      {total === 0 ? (
        <EmptyState
          title="Ще немає товарів"
          description='Додай перший товар на сторінці "Товари", щоб побачити статистику тут'
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Останні додані</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {recent.map((product) => (
                <ProductRow key={product.id} product={product}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.name ?? product.url}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(product.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium">
                    {formatPrice(product.currentPrice, product.currency)}
                  </span>
                </ProductRow>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Знижки зараз</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {deals.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Поки немає товарів із ціною нижче бажаної
                </p>
              ) : (
                deals.items.map((product) => (
                  <ProductRow key={product.id} product={product}>
                    <p className="min-w-0 truncate text-sm font-medium">
                      {product.name ?? product.url}
                    </p>
                    <Badge
                      variant="outline"
                      className="shrink-0 border-transparent bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    >
                      {formatPrice(product.currentPrice, product.currency)}
                    </Badge>
                  </ProductRow>
                ))
              )}
            </CardContent>
          </Card>

          {errors.items.length > 0 && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Потребують уваги</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {errors.items.map((product) => (
                  <ProductRow key={product.id} product={product}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.name ?? product.url}</p>
                      <p className="line-clamp-2 text-xs text-destructive">{product.lastError}</p>
                    </div>
                    <ProductStatusBadge status={product.status} />
                  </ProductRow>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
