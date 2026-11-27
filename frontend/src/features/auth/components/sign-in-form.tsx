'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LineChart, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/form-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { IconInput } from '@/features/auth/components/icon-input';
import { PasswordInput } from '@/features/auth/components/password-input';
import { signInSchema, type SignInInput } from '@/features/auth/schemas/auth-schema';
import { createClient } from '@/lib/supabase/client';

export function SignInForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  async function onSubmit(values: SignInInput) {
    setServerError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) {
      setServerError(error.message);
      return;
    }
    router.push('/');
    router.refresh();
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LineChart className="size-7" />
        </div>
        <CardTitle className="text-2xl font-bold">Увійдіть в акаунт</CardTitle>
        <CardDescription>Раді бачити вас знову</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="sign-in-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {serverError && (
            <Alert variant="destructive">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
          <FormField id="email" label="Email" error={errors.email?.message}>
            <IconInput
              id="email"
              type="email"
              icon={<Mail />}
              placeholder="your@email.com"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </FormField>
          <FormField id="password" label="Пароль" error={errors.password?.message}>
            <PasswordInput
              id="password"
              placeholder="Введіть пароль"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
        </form>
      </CardContent>
      <CardFooter>
        <Button type="submit" form="sign-in-form" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Вхід...' : 'Увійти'}
        </Button>
      </CardFooter>
    </Card>
  );
}
