import { BadRequestException } from '@nestjs/common';
import { createLinkCode } from '@/features/telegram/lib/link-code.js';
import { TelegramLinkService } from '@/features/telegram/telegram-link.service.js';
import type { TelegramService } from '@/features/telegram/telegram.service.js';
import type { TelegramUpdate } from '@/features/telegram/types/telegram-update.type.js';
import type { UsersService } from '@/features/users/users.service.js';

describe('TelegramLinkService', () => {
  const secret = 'test-token';
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
  const start = (code: string, chatId: number, type = 'private'): TelegramUpdate => ({
    update_id: chatId,
    message: { text: `/start ${code}`, chat: { id: chatId, type } },
  });

  function setup(updates: TelegramUpdate[]) {
    const setTelegramChatId = vi.fn(async () => ({}));
    const service = new TelegramLinkService(
      {
        getToken: () => secret,
        getRecentUpdates: async () => updates,
        sendMessage: async () => {},
      } as unknown as TelegramService,
      { setTelegramChatId } as unknown as UsersService,
    );
    return { service, setTelegramChatId };
  }

  it('links the private chat that sent the code of this user', async () => {
    const { service, setTelegramChatId } = setup([
      start(createLinkCode('someone-else', secret, new Date()), 1),
      start(createLinkCode('user', secret, new Date()), 2),
      start(createLinkCode('user', secret, new Date()), 3, 'group'),
    ]);

    await service.confirm('user');

    expect(setTelegramChatId).toHaveBeenCalledWith('user', '2');
  });

  it('rejects an expired code', async () => {
    const { service, setTelegramChatId } = setup([
      start(createLinkCode('user', secret, hoursAgo(2)), 2),
    ]);

    await expect(service.confirm('user')).rejects.toThrow(BadRequestException);
    expect(setTelegramChatId).not.toHaveBeenCalled();
  });
});
