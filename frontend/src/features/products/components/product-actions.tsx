'use client';

import { Pause, Play, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Product } from '@/features/products/types/product';
import { cn } from '@/lib/utils';

export interface ProductActionsProps {
  product: Product;
  isRefreshing: boolean;
  isDeleting: boolean;
  onRefresh: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductActions({
  product,
  isRefreshing,
  isDeleting,
  onRefresh,
  onToggleStatus,
  onDelete,
}: ProductActionsProps) {
  const isPaused = product.status === 'paused';

  return (
    <div className="flex justify-end gap-1 *:size-10 md:*:size-7">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onRefresh(product)}
        disabled={isRefreshing}
        title="Оновити ціну зараз"
      >
        <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onToggleStatus(product)}
        title={isPaused ? 'Відновити' : 'Призупинити'}
      >
        {isPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onDelete(product)}
        disabled={isDeleting}
        title="Видалити"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
