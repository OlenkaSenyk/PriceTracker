import type { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';
import type { CurrentPrice, PreviousPrice } from '@/features/alerts/types/price-point.type.js';
import type { Product } from '@/features/products/entities/product.entity.js';

const numberFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });

export function formatAlertMessage(
  rule: Pick<AlertRule, 'ruleType' | 'thresholdValue'>,
  product: Pick<Product, 'name' | 'sourceDomain' | 'url'>,
  previous: PreviousPrice,
  current: CurrentPrice,
): string {
  const money = (value: number) => `${numberFormat.format(value)} ${current.currency}`;
  const threshold = Number(rule.thresholdValue);
  const reasons: Record<AlertRuleType, string> = {
    [AlertRuleType.PRICE_BELOW]: `Ціна досягла порогу ${money(threshold)}`,
    [AlertRuleType.PERCENT_DROP]: `Знижка щонайменше ${numberFormat.format(threshold)}%`,
    [AlertRuleType.ANY_CHANGE]: 'Ціна змінилась',
  };
  const before =
    previous.price !== null && previous.price !== current.price
      ? ` (було ${money(previous.price)})`
      : '';

  return [
    `🔔 ${product.name ?? product.sourceDomain}`,
    reasons[rule.ruleType],
    `Зараз: ${money(current.price)}${before}`,
    product.url,
  ].join('\n');
}
