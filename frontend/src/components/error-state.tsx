import { Button } from '@/components/ui/button';

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-12 text-center"
    >
      <p className="text-sm font-medium">Не вдалося завантажити дані</p>
      <p className="text-sm text-muted-foreground">Перевір з’єднання і спробуй ще раз</p>
      <Button variant="outline" onClick={onRetry}>
        Спробувати ще
      </Button>
    </div>
  );
}
