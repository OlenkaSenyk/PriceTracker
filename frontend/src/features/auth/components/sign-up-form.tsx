'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LineChart, Mail, User } from 'lucide-react';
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
import { signUpSchema, type SignUpInput } from '@/features/auth/schemas/auth-schema';
import { createClient } from '@/lib/supabase/client';

export function SignUpForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) });

  async function onSubmit(values: SignUpInput) {
    setServerError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { full_name: values.fullName } },
    });
    if (error) {
      setServerError(error.message);
      return;
    }
    if (data.session) {
      router.push('/');
      router.refresh();
      return;
    }
    setConfirmationSent(true);
  }

  if (confirmationSent) {
    return (
      <Card className="w-full shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Перевірте пошту</CardTitle>
          <CardDescription>
            Ми надіслали лист для підтвердження акаунту. Перейдіть за посиланням у листі, щоб
            завершити реєстрацію.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LineChart className="size-7" />
        </div>
        <CardTitle className="text-2xl font-bold">Створіть акаунт</CardTitle>
        <CardDescription>Відстежуйте ціни і не пропускайте вигідні знижки</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="sign-up-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {serverError && (
            <Alert variant="destructive">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
          <FormField id="fullName" label="Повне ім'я" error={errors.fullName?.message}>
            <IconInput
              id="fullName"
              icon={<User />}
              placeholder="Jane Doe"
              autoComplete="name"
              aria-invalid={!!errors.fullName}
              {...register('fullName')}
            />
          </FormField>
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
          <FormField
            id="password"
            label="Пароль"
            error={errors.password?.message}
            hint="Пароль має містити щонайменше 8 символів"
          >
            <PasswordInput
              id="password"
              placeholder="Введіть пароль"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
          <FormField
            id="confirmPassword"
            label="Підтвердіть пароль"
            error={errors.confirmPassword?.message}
          >
            <PasswordInput
              id="confirmPassword"
              placeholder="Повторіть пароль"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register('confirmPassword')}
            />
          </FormField>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button type="submit" form="sign-up-form" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Реєстрація...' : 'Створити акаунт'}
        </Button>
      </CardFooter>
    </Card>
  );
}
