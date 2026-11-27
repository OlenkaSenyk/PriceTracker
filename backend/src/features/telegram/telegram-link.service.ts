import { BadGatewayException, BadRequestException, Injectable, Logger } from '@nestjs/common';
import { createLinkCode, getValidLinkCodes } from '@/features/telegram/lib/link-code.js';
import { TelegramService } from '@/features/telegram/telegram.service.js';
import type { UserProfile } from '@/features/users/entities/user-profile.entity.js';
import { UsersService } from '@/features/users/users.service.js';

@Injectable()
export class TelegramLinkService {
  private readonly logger = new Logger(TelegramLinkService.name);

  constructor(
    private readonly telegramService: TelegramService,
    private readonly usersService: UsersService,
  ) {}

  async createLink(userId: string): Promise<{ url: string }> {
    const code = createLinkCode(userId, this.telegramService.getToken(), new Date());
    const username = await this.reachTelegram(() => this.telegramService.getBotUsername());
    return { url: `https://t.me/${username}?start=${code}` };
  }

  async confirm(userId: string): Promise<UserProfile> {
    const codes = getValidLinkCodes(userId, this.telegramService.getToken(), new Date());
    const expected = new Set(codes.map((code) => `/start ${code}`));
    const updates = await this.reachTelegram(() => this.telegramService.getRecentUpdates());

    const message = updates
      .map((update) => update.message)
      .findLast((item) => item?.chat.type === 'private' && expected.has(item.text ?? ''));
    if (!message) {
      throw new BadRequestException(
        'Повідомлення від тебе ще немає. Натисни Start у боті та спробуй ще раз',
      );
    }

    const chatId = String(message.chat.id);
    const profile = await this.usersService.setTelegramChatId(userId, chatId);
    await this.telegramService
      .sendMessage(chatId, '✅ Telegram підключено. Сюди надходитимуть сповіщення про ціни.')
      .catch((error: Error) => this.logger.warn(error.message));
    return profile;
  }

  async disconnect(userId: string): Promise<void> {
    await this.usersService.setTelegramChatId(userId, null);
  }

  private async reachTelegram<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : 'Telegram request failed');
      throw new BadGatewayException('Не вдалося зв’язатися з Telegram, спробуй пізніше');
    }
  }
}
