import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ProductStatus } from '@/features/products/types/product';

const STATUS_LABEL: Record<ProductStatus, string> = {
  active: 'Активний',
  paused: 'Призупинено',
  error: 'Помилка',
};

const STATUS_CLASS: Record<ProductStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  paused: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  error: 'bg-destructive/10 text-destructive',
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge variant="outline" className={cn('border-transparent', STATUS_CLASS[status])}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
