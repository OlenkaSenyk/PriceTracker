import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function ListSkeleton({ rows, rowClassName }: { rows: number; rowClassName: string }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className={cn('w-full', rowClassName)} />
      ))}
    </div>
  );
}
