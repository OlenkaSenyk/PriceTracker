import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PROFILE_KEY } from '@/features/settings/hooks/use-user-profile';
import { confirmTelegramLink, createTelegramLink, disconnectTelegram } from '@/lib/api/telegram';
import { toastApiError } from '@/lib/toast';

export function useCreateTelegramLink() {
  return useMutation({
    mutationFn: createTelegramLink,
    onError: (error) => toastApiError(error, 'Не вдалося отримати посилання на бота'),
  });
}

export function useConfirmTelegramLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmTelegramLink,
    onSuccess: (profile) => {
      queryClient.setQueryData(PROFILE_KEY, profile);
      toast.success('Telegram підключено');
    },
    onError: (error) => toastApiError(error, 'Не вдалося підключити Telegram'),
  });
}

export function useDisconnectTelegram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: disconnectTelegram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success('Telegram відключено');
    },
    onError: (error) => toastApiError(error, 'Не вдалося відключити Telegram'),
  });
}
