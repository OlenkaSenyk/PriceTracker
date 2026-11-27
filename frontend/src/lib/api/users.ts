import { apiFetch } from '@/lib/api/client';
import type { UserProfile } from '@/features/settings/types/user-profile';

export interface UpdateUserProfilePayload {
  displayName?: string;
  defaultCurrency?: string;
  timezone?: string;
  defaultRefreshIntervalHours?: number;
}

export function getMyProfile(): Promise<UserProfile> {
  return apiFetch<UserProfile>('/users/me');
}

export function updateMyProfile(payload: UpdateUserProfilePayload): Promise<UserProfile> {
  return apiFetch<UserProfile>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
