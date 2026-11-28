'use client';

import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useConfirmTelegramLink,
  useCreateTelegramLink,
  useDisconnectTelegram,
} from '@/features/settings/hooks/use-telegram';
import { useUserProfile } from '@/features/settings/hooks/use-user-profile';

export function TelegramCard() {
  const { data: profile, isPending } = useUserProfile();
  const createLink = useCreateTelegramLink();
  const confirmLink = useConfirmTelegramLink();
  const disconnect = useDisconnectTelegram();

  if (isPending) {
    return <Skeleton className="h-40 w-full" />;
  }

  if (!profile) {
    return null;
  }

  const connected = !!profile.telegramChatId;

  function handleDisconnect() {
    createLink.reset();
    disconnect.mutate();
  }

  function renderActions() {
    if (connected) {
      return (
        <Button variant="outline" onClick={handleDisconnect} disabled={disconnect.isPending}>
          Відключити
        </Button>
      );
    }
    if (!createLink.data) {
      return (
        <Button onClick={() => createLink.mutate()} disabled={createLink.isPending}>
          Підключити Telegram
        </Button>
      );
    }
    return (
      <>
        <p className="text-sm text-muted-foreground">
          Відкрий бота, натисни Start, а тоді повернись і перевір підключення.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={createLink.data.url}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants()}
          >
            Відкрити бота
          </a>
          <Button
            variant="outline"
            onClick={() => confirmLink.mutate()}
            disabled={confirmLink.isPending}
          >
            {confirmLink.isPending ? 'Перевіряємо...' : 'Перевірити підключення'}
          </Button>
        </div>
      </>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Telegram</CardTitle>
        <CardDescription>
          {connected
            ? 'Підключено: сповіщення про ціни надходять у Telegram'
            : 'Підключи, щоб отримувати сповіщення про ціни'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-3">{renderActions()}</CardContent>
    </Card>
  );
}
