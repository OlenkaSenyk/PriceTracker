import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMyProfile, updateMyProfile, type UpdateUserProfilePayload } from '@/lib/api/users';

export const PROFILE_KEY = ['profile', 'me'];

export function useUserProfile() {
  return useQuery({ queryKey: PROFILE_KEY, queryFn: getMyProfile });
}

export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateUserProfilePayload) => updateMyProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY }).then();
    },
  });
}
