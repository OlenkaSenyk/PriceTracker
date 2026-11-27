import type { Repository } from 'typeorm';
import { AlertNotifierService } from '@/features/alerts/alert-notifier.service.js';
import type { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { AlertChannel } from '@/features/alerts/enums/alert-channel.enum.js';
import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';
import type { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import type { TelegramService } from '@/features/telegram/telegram.service.js';
import type { UsersService } from '@/features/users/users.service.js';

describe('AlertNotifierService', () => {
  const product = {
    id: 'product',
    userId: 'user',
    name: 'Phone',
    sourceDomain: 'shop.test',
    url: 'https://shop.test/phone',
    currentPrice: '90',
    currency: 'PLN',
  } as Product;
  const previous = { price: 120, currency: 'PLN' };
  const priceBelow = {
    id: 'rule',
    ruleType: AlertRuleType.PRICE_BELOW,
    thresholdValue: '100',
    lastTriggeredAt: null,
  };

  function setup({ chatId = '42' as string | null, send = async () => {} } = {}) {
    const update = vi.fn();
    const sendMessage = vi.fn(send);
    const service = new AlertNotifierService(
      { find: async () => [priceBelow], update } as unknown as Repository<AlertRule>,
      { findTelegramChatId: async () => chatId } as unknown as UsersService,
      { isConfigured: true, sendMessage } as unknown as TelegramService,
    );
    return { service, update, sendMessage };
  }

  it('sends a message and remembers when', async () => {
    const { service, update, sendMessage } = setup();

    await service.notify(product, previous);

    expect(sendMessage).toHaveBeenCalledWith('42', expect.stringContaining('https://shop.test'));
    expect(update).toHaveBeenCalledWith('rule', { lastTriggeredAt: expect.any(Date) });
  });

  it('sends nothing while Telegram is not linked', async () => {
    const { service, update, sendMessage } = setup({ chatId: null });

    await service.notify(product, previous);

    expect(sendMessage).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it('keeps the rule ready to retry when sending fails, without throwing', async () => {
    const { service, update } = setup({
      send: async () => {
        throw new Error('Telegram sendMessage failed: 403');
      },
    });

    await expect(service.notify(product, previous)).resolves.toBeUndefined();

    expect(update).toHaveBeenCalledWith('rule', { lastTriggeredAt: null });
  });

  describe('a new rule', () => {
    const active = { ...product, status: ProductStatus.ACTIVE };
    const newRule = (changes: Partial<AlertRule> = {}) =>
      ({ ...priceBelow, enabled: true, channel: AlertChannel.TELEGRAM, ...changes }) as AlertRule;

    it('is sent at once when the known price already matches', async () => {
      const { service, update, sendMessage } = setup();

      await service.checkNewRule(active, newRule());

      expect(sendMessage).toHaveBeenCalledOnce();
      expect(sendMessage).toHaveBeenCalledWith('42', expect.not.stringContaining('було'));
      expect(update).toHaveBeenCalledWith('rule', { lastTriggeredAt: expect.any(Date) });
    });

    it.each([
      ['the price is above the threshold', active, newRule({ thresholdValue: '80' })],
      ['it waits for a change', active, newRule({ ruleType: AlertRuleType.ANY_CHANGE })],
      ['it waits for a drop', active, newRule({ ruleType: AlertRuleType.PERCENT_DROP })],
      ['the product has no price yet', { ...active, currentPrice: null }, newRule()],
      ['the last check failed', { ...active, status: ProductStatus.ERROR }, newRule()],
      ['the product is paused', { ...active, status: ProductStatus.PAUSED }, newRule()],
    ])('stays silent when %s', async (_reason, target, rule) => {
      const { service, sendMessage } = setup();

      await service.checkNewRule(target as Product, rule);

      expect(sendMessage).not.toHaveBeenCalled();
    });
  });
});
