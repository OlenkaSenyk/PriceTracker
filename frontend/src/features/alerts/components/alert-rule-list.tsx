'use client';

import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { ListSkeleton } from '@/components/list-skeleton';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  useAlertRulesPage,
  useDeleteAlertRule,
  useUpdateAlertRule,
} from '@/features/alerts/hooks/use-alert-rules';
import type { AlertRule } from '@/features/alerts/types/alert-rule';
import { usePage } from '@/hooks/use-page';
import { formatDateTime, formatPrice } from '@/lib/format';

const CHANNEL_LABELS: Record<AlertRule['channel'], string> = {
  email: 'Email',
  telegram: 'Telegram',
};

function describeRule(rule: AlertRule): string {
  if (rule.ruleType === 'price_below') {
    if (!rule.thresholdValue) return 'Ціна нижче порогу';
    return `Ціна ≤ ${formatPrice(rule.thresholdValue, rule.product?.currency ?? null)}`;
  }
  if (rule.ruleType === 'percent_drop') {
    return `Знижка ≥ ${rule.thresholdValue ?? '?'}% за одну перевірку`;
  }
  return 'Будь-яка зміна ціни';
}

export function AlertRuleList() {
  const [page, setPage] = usePage();
  const { data, isPending, isPlaceholderData, refetch } = useAlertRulesPage(page);
  const updateRule = useUpdateAlertRule();
  const deleteRule = useDeleteAlertRule();

  function handleDelete(rule: AlertRule) {
    if (confirm('Видалити це правило?')) {
      deleteRule.mutate(rule.id);
    }
  }

  if (isPending) {
    return <ListSkeleton rows={3} rowClassName="h-16" />;
  }

  if (!data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (data.total === 0) {
    return (
      <EmptyState
        title="Правил ще немає"
        description="Додай перше правило, щоб знати, коли ціна впаде"
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {data.items.map((rule) => (
        <div
          key={rule.id}
          className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:gap-4"
        >
          <div className="min-w-0 flex-1">
            <Link
              href={`/products/${rule.productId}`}
              className="line-clamp-2 text-sm font-medium wrap-anywhere hover:underline md:line-clamp-1"
            >
              {rule.product?.name ?? rule.product?.url ?? rule.productId}
            </Link>
            <p className="text-sm text-muted-foreground">
              {describeRule(rule)}
              {rule.lastTriggeredAt && ` · спрацювало ${formatDateTime(rule.lastTriggeredAt)}`}
            </p>
          </div>
          <div className="flex items-center gap-4 border-t pt-3 md:border-t-0 md:pt-0">
            <Badge variant="outline">{CHANNEL_LABELS[rule.channel]}</Badge>
            <Switch
              className="ml-auto md:ml-0"
              checked={rule.enabled}
              onCheckedChange={(enabled) =>
                updateRule.mutate({ id: rule.id, payload: { enabled } })
              }
            />
            <Button
              variant="ghost"
              size="icon-sm"
              className="size-10 md:size-7"
              onClick={() => handleDelete(rule)}
              title="Видалити"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      ))}
      <Pagination data={data} isPending={isPlaceholderData} onPageChange={setPage} />
    </div>
  );
}
