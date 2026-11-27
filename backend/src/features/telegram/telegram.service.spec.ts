import type { ConfigService } from '@nestjs/config';
import { TelegramService } from '@/features/telegram/telegram.service.js';

describe('TelegramService', () => {
  const token = '123456:test-token';
  const service = new TelegramService({ get: () => token } as unknown as ConfigService);

  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [
      'network error',
      async () => {
        throw new TypeError(`Failed to fetch https://api.telegram.org/bot${token}/sendMessage`);
      },
    ],
    [
      'API error',
      async () => Response.json({ ok: false, description: 'Forbidden' }, { status: 403 }),
    ],
  ])('never leaks the token on a %s', async (_name, fakeFetch) => {
    vi.stubGlobal('fetch', fakeFetch);

    const error = await service.sendMessage('42', 'hi').catch((reason: Error) => reason);

    expect(error).toBeInstanceOf(Error);
    expect(String((error as Error).stack)).not.toContain(token);
    expect((error as Error).cause).toBeUndefined();
  });
});
