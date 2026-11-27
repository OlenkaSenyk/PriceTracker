import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  TelegramResponse,
  TelegramUpdate,
} from '@/features/telegram/types/telegram-update.type.js';

const API_URL = 'https://api.telegram.org';
const REQUEST_TIMEOUT_MS = 10_000;

@Injectable()
export class TelegramService {
  constructor(private readonly configService: ConfigService) {}

  get isConfigured(): boolean {
    return !!this.configService.get<string>('TELEGRAM_BOT_TOKEN');
  }

  getToken(): string {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    if (!token) {
      throw new ServiceUnavailableException('Telegram-бота ще не налаштовано на сервері');
    }
    return token;
  }

  async getBotUsername(): Promise<string> {
    const bot = await this.call<{ username: string }>('getMe');
    return bot.username;
  }

  getRecentUpdates(): Promise<TelegramUpdate[]> {
    return this.call<TelegramUpdate[]>('getUpdates', {
      offset: -100,
      allowed_updates: ['message'],
    });
  }

  async sendMessage(chatId: string, text: string): Promise<void> {
    await this.call('sendMessage', { chat_id: chatId, text });
  }

  private async call<T>(method: string, payload: object = {}): Promise<T> {
    const url = `${API_URL}/bot${this.getToken()}/${method}`;
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'unknown';
      throw new Error(`Telegram ${method} failed: ${reason}`);
    }

    const body = (await response.json().catch(() => null)) as TelegramResponse<T> | null;
    if (!body?.ok) {
      throw new Error(
        `Telegram ${method} failed: ${response.status} ${body?.description ?? ''}`.trim(),
      );
    }
    return body.result;
  }
}
