'use client';

import { LineChart } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AuthNavbar() {
  const pathname = usePathname();
  const isSignIn = pathname === '/sign-in';

  return (
    <header className="relative z-10 flex w-full items-center justify-between px-6 py-4 sm:px-10">
      <div className="flex items-center gap-2">
        <LineChart className="size-5 text-primary" />
        <span className="text-lg font-bold">PriceTracker</span>
      </div>
      <p className="text-sm text-muted-foreground">
        {isSignIn ? (
          <>
            Немає акаунту?{' '}
            <Link
              href="/sign-up"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Зареєструватися
            </Link>
          </>
        ) : (
          <>
            Вже є акаунт?{' '}
            <Link
              href="/sign-in"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Увійти
            </Link>
          </>
        )}
      </p>
    </header>
  );
}
