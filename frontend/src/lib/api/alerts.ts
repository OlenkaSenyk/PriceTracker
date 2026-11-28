import { apiFetch } from '@/lib/api/client';
import { toQuery } from '@/lib/api/to-query';
import type { AlertChannel, AlertRule, AlertRuleType } from '@/features/alerts/types/alert-rule';
import type { Paginated } from '@/lib/types/paginated';

export interface CreateAlertRulePayload {
  ruleType: AlertRuleType;
  thresholdValue?: number;
  channel?: AlertChannel;
}

export interface UpdateAlertRulePayload {
  thresholdValue?: number;
  channel?: AlertChannel;
  enabled?: boolean;
}

export function listAlertRules(params: {
  page: number;
  pageSize: number;
}): Promise<Paginated<AlertRule>> {
  return apiFetch<Paginated<AlertRule>>(`/alert-rules${toQuery(params)}`);
}

export function createAlertRule(
  productId: string,
  payload: CreateAlertRulePayload,
): Promise<AlertRule> {
  return apiFetch<AlertRule>(`/products/${productId}/alert-rules`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAlertRule(id: string, payload: UpdateAlertRulePayload): Promise<AlertRule> {
  return apiFetch<AlertRule>(`/alert-rules/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteAlertRule(id: string): Promise<void> {
  return apiFetch<void>(`/alert-rules/${id}`, { method: 'DELETE' });
}
