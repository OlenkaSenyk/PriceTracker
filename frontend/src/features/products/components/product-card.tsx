'use client';

import Link from 'next/link';
import {
  ProductActions,
  type ProductActionsProps,
} from '@/features/products/components/product-actions';
import { ProductStatusBadge } from '@/features/products/components/product-status-badge';
import { formatDateTime, formatPrice } from '@/lib/format';

export function ProductCard(props: ProductActionsProps) {
  const { product } = props;

  return (
    <li className="flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/products/${product.id}`}
            className="line-clamp-2 text-sm font-medium wrap-anywhere hover:underline"
          >
            {product.name ?? product.url}
          </Link>
          <p className="truncate text-xs text-muted-foreground">{product.sourceDomain}</p>
        </div>
        <ProductStatusBadge status={product.status} />
      </div>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <p className="text-lg font-semibold">
            {formatPrice(product.currentPrice, product.currency)}
          </p>
          <div className="-mr-2 ml-auto">
            <ProductActions {...props} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Оновлено: {formatDateTime(product.lastCheckedAt)}
        </p>
      </div>
    </li>
  );
}
