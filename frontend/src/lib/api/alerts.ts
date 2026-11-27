import { apiFetch } from '@/lib/api/client';
import type { AlertChannel, AlertRule, AlertRuleType } from '@/features/alerts/types/alert-rule';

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

export function listAlertRules(): Promise<AlertRule[]> {
  return apiFetch<AlertRule[]>('/alert-rules');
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
