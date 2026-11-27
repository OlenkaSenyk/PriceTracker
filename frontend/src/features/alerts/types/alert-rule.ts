import type { Product } from '@/features/products/types/product';

export type AlertRuleType = 'price_below' | 'percent_drop' | 'any_change';
export type AlertChannel = 'email' | 'telegram';

export interface AlertRule {
  id: string;
  productId: string;
  ruleType: AlertRuleType;
  thresholdValue: string | null;
  channel: AlertChannel;
  enabled: boolean;
  lastTriggeredAt: string | null;
  createdAt: string;
  updatedAt: string;
  product?: Pick<Product, 'id' | 'name' | 'url' | 'sourceDomain' | 'currency'>;
}
