'use client';

import { Info } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useUserProfile } from '@/features/settings/hooks/use-user-profile';

export function TelegramNotice() {
  const { data: profile } = useUserProfile();

  if (!profile) {
    return null;
  }

  return (
    <Alert>
      <Info className="size-4" />
      <AlertDescription>
        {profile.telegramChatId ? (
          'Правила перевіряються при створенні та після кожного оновлення ціни, сповіщення надходять у Telegram.'
        ) : (
          <p>
            Щоб отримувати сповіщення, <Link href="/settings">підключи Telegram</Link> у
            налаштуваннях.
          </p>
        )}
      </AlertDescription>
    </Alert>
  );
}
