'use client';

import { Pause, Play, RefreshCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { EmptyState } from '@/components/empty-state';
import { ListSkeleton } from '@/components/list-skeleton';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ProductStatusBadge } from '@/features/products/components/product-status-badge';
import {
  useDeleteProduct,
  useProducts,
  useRefreshProduct,
  useUpdateProduct,
} from '@/features/products/hooks/use-products';
import { confirmProductDeletion } from '@/features/products/lib/confirm-product-deletion';
import type { Product } from '@/features/products/types/product';
import { formatDateTime, formatPrice } from '@/lib/format';
import { toastApiError } from '@/lib/toast';
import { cn } from '@/lib/utils';

function matchesQuery(product: Product, query: string) {
  return [product.name, product.url, product.sourceDomain].some((field) =>
    field?.toLowerCase().includes(query),
  );
}

export function ProductListTable() {
  const { data: products, isLoading } = useProducts();
  const searchParams = useSearchParams();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const refreshProduct = useRefreshProduct();

  const query = searchParams.get('q')?.trim().toLowerCase() ?? '';
  const filteredProducts = (products ?? []).filter(
    (product) => !query || matchesQuery(product, query),
  );
  const refreshingId = refreshProduct.isPending ? refreshProduct.variables : null;
  const deletingId = deleteProduct.isPending ? deleteProduct.variables : null;

  function handleToggleStatus(product: Product) {
    const status = product.status === 'paused' ? 'active' : 'paused';
    updateProduct.mutate(
      { id: product.id, payload: { status } },
      { onError: (error) => toastApiError(error, 'Не вдалося оновити статус') },
    );
  }

  function handleDelete(product: Product) {
    if (confirmProductDeletion(product)) {
      deleteProduct.mutate(product.id);
    }
  }

  if (isLoading) {
    return <ListSkeleton rows={4} rowClassName="h-12" />;
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        title="Товарів ще немає"
        description="Додай перше посилання на товар, щоб почати відстежувати ціну"
      />
    );
  }

  if (filteredProducts.length === 0) {
    return <EmptyState title="Нічого не знайдено" description="Спробуй інший пошуковий запит" />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Товар</TableHead>
          <TableHead>Джерело</TableHead>
          <TableHead>Ціна</TableHead>
          <TableHead>Оновлено</TableHead>
          <TableHead>Статус</TableHead>
          <TableHead className="text-right">Дії</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredProducts.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="max-w-60 truncate font-medium">
              <Link href={`/products/${product.id}`} className="hover:underline">
                {product.name ?? product.url}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">{product.sourceDomain}</TableCell>
            <TableCell>{formatPrice(product.currentPrice, product.currency)}</TableCell>
            <TableCell className="text-muted-foreground">
              {formatDateTime(product.lastCheckedAt)}
            </TableCell>
            <TableCell>
              <ProductStatusBadge status={product.status} />
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => refreshProduct.mutate(product.id)}
                  disabled={refreshingId === product.id}
                  title="Оновити ціну зараз"
                >
                  <RefreshCw
                    className={cn('size-4', refreshingId === product.id && 'animate-spin')}
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleToggleStatus(product)}
                  title={product.status === 'paused' ? 'Відновити' : 'Призупинити'}
                >
                  {product.status === 'paused' ? (
                    <Play className="size-4" />
                  ) : (
                    <Pause className="size-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(product)}
                  disabled={deletingId === product.id}
                  title="Видалити"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
