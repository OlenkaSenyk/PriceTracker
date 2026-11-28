'use client';

import { ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EditProductDialog } from '@/features/products/components/edit-product-dialog';
import { ProductStatusBadge } from '@/features/products/components/product-status-badge';
import type { Product } from '@/features/products/types/product';
import { formatDateTime, formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ProductInfoCard({
  product,
  onRefresh,
  isRefreshing,
  onDelete,
  isDeleting,
}: {
  product: Product;
  onRefresh: () => void;
  isRefreshing: boolean;
  onDelete: () => void;
  isDeleting: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name ?? product.sourceDomain}
            className="h-40 w-full shrink-0 rounded-lg border bg-muted object-contain p-1 sm:size-24"
          />
        ) : (
          <div className="flex size-24 shrink-0 items-center justify-center rounded-lg border bg-muted text-center text-xs text-muted-foreground">
            Немає фото
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between">
            <div className="max-w-full min-w-0">
              <h1 className="text-lg font-bold wrap-anywhere md:text-xl">
                {product.name ?? product.url}
              </h1>
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 text-sm text-muted-foreground hover:underline"
              >
                <span className="truncate">{product.sourceDomain}</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
            </div>
            <ProductStatusBadge status={product.status} />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:gap-6">
            <div>
              <p className="text-xs text-muted-foreground">Поточна ціна</p>
              <p className="text-lg font-semibold">
                {formatPrice(product.currentPrice, product.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Бажана ціна</p>
              <p className="text-lg font-semibold">
                {formatPrice(product.targetPrice, product.currency)}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-muted-foreground">Оновлено</p>
              <p className="text-lg font-semibold">{formatDateTime(product.lastCheckedAt)}</p>
            </div>
          </div>
          {product.status !== 'active' && product.lastError && (
            <p className="text-sm wrap-anywhere text-destructive">{product.lastError}</p>
          )}
          <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="col-span-2"
            >
              <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
              Оновити зараз
            </Button>
            <EditProductDialog product={product} />
            <Button
              variant="outline"
              size="sm"
              onClick={onDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
              Видалити
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
