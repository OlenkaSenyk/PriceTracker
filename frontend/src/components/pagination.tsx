import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/lib/types/paginated';
import { cn } from '@/lib/utils';

export function Pagination({
  data,
  isPending,
  onPageChange,
  className,
}: {
  data: Paginated<unknown>;
  isPending: boolean;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const { page, total, pageSize } = data;
  const pageCount = Math.ceil(total / pageSize);

  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav aria-label="Сторінки" className={cn('flex items-center justify-between gap-2', className)}>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="size-4" />
        Назад
      </Button>
      <span className="text-sm whitespace-nowrap text-muted-foreground">
        {page} з {pageCount}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending || page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Далі
        <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}
