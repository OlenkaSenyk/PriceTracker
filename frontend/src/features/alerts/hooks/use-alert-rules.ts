import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  createAlertRule,
  deleteAlertRule,
  listAlertRules,
  updateAlertRule,
  type CreateAlertRulePayload,
  type UpdateAlertRulePayload,
} from '@/lib/api/alerts';
import { toastApiError } from '@/lib/toast';

const ALERT_RULES_KEY = ['alert-rules'];
const PAGE_SIZE = 10;

export function useAlertRulesPage(page: number) {
  return useQuery({
    queryKey: [...ALERT_RULES_KEY, page],
    queryFn: () => listAlertRules({ page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAlertRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, payload }: { productId: string; payload: CreateAlertRulePayload }) =>
      createAlertRule(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ALERT_RULES_KEY });
    },
  });
}

export function useUpdateAlertRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAlertRulePayload }) =>
      updateAlertRule(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ALERT_RULES_KEY });
    },
    onError: (error) => toastApiError(error, 'Не вдалося оновити правило'),
  });
}

export function useDeleteAlertRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAlertRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ALERT_RULES_KEY });
      toast.success('Правило видалено');
    },
    onError: (error) => toastApiError(error, 'Не вдалося видалити правило'),
  });
}
