'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { EmptyState } from '@/components/empty-state';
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
import { ProductActions } from '@/features/products/components/product-actions';
import { ProductCard } from '@/features/products/components/product-card';
import { ProductStatusBadge } from '@/features/products/components/product-status-badge';
import {
  useDeleteProduct,
  useProductsPage,
  useRefreshProduct,
  useUpdateProduct,
} from '@/features/products/hooks/use-products';
import { confirmProductDeletion } from '@/features/products/lib/confirm-product-deletion';
import type { Product } from '@/features/products/types/product';
import { usePage } from '@/hooks/use-page';
import { formatDateTime, formatPrice } from '@/lib/format';
import { toastApiError } from '@/lib/toast';

export function ProductListTable() {
  const query = useSearchParams().get('q')?.trim() ?? '';
  const [page, setPage] = usePage(query);
  const { data, isPending, isPlaceholderData, refetch } = useProductsPage(page, query);
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const refreshProduct = useRefreshProduct();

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

  function actionProps(product: Product) {
    return {
      product,
      isRefreshing: refreshingId === product.id,
      isDeleting: deletingId === product.id,
      onRefresh: () => refreshProduct.mutate(product.id),
      onToggleStatus: handleToggleStatus,
      onDelete: handleDelete,
    };
  }

  if (isPending) {
    return <ListSkeleton rows={4} rowClassName="h-12" />;
  }

  if (!data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (data.total === 0) {
    return query ? (
      <EmptyState title="Нічого не знайдено" description="Спробуй інший пошуковий запит" />
    ) : (
      <EmptyState
        title="Товарів ще немає"
        description="Додай перше посилання на товар, щоб почати відстежувати ціну"
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3 lg:hidden">
        {data.items.map((product) => (
          <ProductCard key={product.id} {...actionProps(product)} />
        ))}
      </ul>
      <div className="hidden lg:block">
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
            {data.items.map((product) => (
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
                  <ProductActions {...actionProps(product)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination data={data} isPending={isPlaceholderData} onPageChange={setPage} />
    </div>
  );
}
