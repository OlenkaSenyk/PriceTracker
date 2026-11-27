import type { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';
import type { CurrentPrice, PreviousPrice } from '@/features/alerts/types/price-point.type.js';

const FLOAT_TOLERANCE = 1e-6;

export function isRuleTriggered(
  rule: Pick<AlertRule, 'ruleType' | 'thresholdValue' | 'lastTriggeredAt'>,
  previous: PreviousPrice,
  current: CurrentPrice,
): boolean {
  if (previous.currency && previous.currency !== current.currency) {
    return false;
  }
  const threshold = rule.thresholdValue === null ? null : Number(rule.thresholdValue);

  switch (rule.ruleType) {
    case AlertRuleType.PRICE_BELOW:
      if (threshold === null || current.price > threshold) {
        return false;
      }
      return !rule.lastTriggeredAt || (previous.price !== null && previous.price > threshold);
    case AlertRuleType.PERCENT_DROP:
      if (threshold === null || !previous.price) {
        return false;
      }
      return (
        (previous.price - current.price) * 100 - threshold * previous.price >= -FLOAT_TOLERANCE
      );
    case AlertRuleType.ANY_CHANGE:
      return previous.price !== null && previous.price !== current.price;
  }
}
