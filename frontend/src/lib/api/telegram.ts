import { apiFetch } from '@/lib/api/client';
import type { UserProfile } from '@/features/settings/types/user-profile';

export function createTelegramLink(): Promise<{ url: string }> {
  return apiFetch<{ url: string }>('/telegram/link', { method: 'POST' });
}

export function confirmTelegramLink(): Promise<UserProfile> {
  return apiFetch<UserProfile>('/telegram/link/confirm', { method: 'POST' });
}

export function disconnectTelegram(): Promise<void> {
  return apiFetch<void>('/telegram/link', { method: 'DELETE' });
}
