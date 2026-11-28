'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ErrorState } from '@/components/error-state';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useUpdateUserProfile, useUserProfile } from '@/features/settings/hooks/use-user-profile';
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/settings/schemas/profile-schema';
import { useCurrentUserEmail } from '@/hooks/use-current-user-email';
import { toastApiError } from '@/lib/toast';
import { toOptionalNumber } from '@/lib/validation';

export function ProfileSettingsForm() {
  const { data: profile, isPending, refetch } = useUserProfile();
  const updateProfile = useUpdateUserProfile();
  const email = useCurrentUserEmail();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    values: profile
      ? {
          displayName: profile.displayName ?? '',
          defaultCurrency: profile.defaultCurrency ?? '',
          timezone: profile.timezone ?? '',
          defaultRefreshIntervalHours: profile.defaultRefreshIntervalHours?.toString() ?? '',
        }
      : undefined,
  });

  async function onSubmit(values: ProfileFormValues) {
    try {
      await updateProfile.mutateAsync({
        displayName: values.displayName?.trim() || null,
        defaultCurrency: values.defaultCurrency?.toUpperCase() || undefined,
        timezone: values.timezone?.trim() || null,
        defaultRefreshIntervalHours: toOptionalNumber(values.defaultRefreshIntervalHours),
      });
      toast.success('Профіль оновлено');
    } catch (error) {
      toastApiError(error, 'Не вдалося оновити профіль');
    }
  }

  function detectTimezone() {
    setValue('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
  }

  if (isPending) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (!profile) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Профіль</CardTitle>
        {email && <CardDescription className="wrap-anywhere">Акаунт: {email}</CardDescription>}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField id="displayName" label="Ім'я">
            <Input id="displayName" placeholder="Ваше ім'я" {...register('displayName')} />
          </FormField>
          <FormField
            id="defaultCurrency"
            label="Валюта за замовчуванням"
            error={errors.defaultCurrency?.message}
          >
            <Input
              id="defaultCurrency"
              placeholder="USD"
              maxLength={3}
              className="uppercase"
              aria-invalid={!!errors.defaultCurrency}
              {...register('defaultCurrency')}
            />
          </FormField>
          <FormField id="timezone" label="Часовий пояс">
            <div className="flex gap-2">
              <Input id="timezone" placeholder="Europe/Kyiv" {...register('timezone')} />
              <Button type="button" variant="outline" onClick={detectTimezone}>
                Визначити
              </Button>
            </div>
          </FormField>
          <FormField
            id="defaultRefreshIntervalHours"
            label="Інтервал перевірки за замовчуванням, год"
            error={errors.defaultRefreshIntervalHours?.message}
          >
            <Input
              id="defaultRefreshIntervalHours"
              type="number"
              placeholder="4"
              aria-invalid={!!errors.defaultRefreshIntervalHours}
              {...register('defaultRefreshIntervalHours')}
            />
          </FormField>
          <Button type="submit" className="w-fit" disabled={isSubmitting}>
            {isSubmitting ? 'Зберігаємо...' : 'Зберегти'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
