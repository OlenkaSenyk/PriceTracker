import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { AlertChannel } from '@/features/alerts/enums/alert-channel.enum.js';
import { formatAlertMessage } from '@/features/alerts/lib/format-alert-message.js';
import { isRuleTriggered } from '@/features/alerts/lib/is-rule-triggered.js';
import type { CurrentPrice, PreviousPrice } from '@/features/alerts/types/price-point.type.js';
import type { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import { TelegramService } from '@/features/telegram/telegram.service.js';
import { UsersService } from '@/features/users/users.service.js';

@Injectable()
export class AlertNotifierService {
  private readonly logger = new Logger(AlertNotifierService.name);

  constructor(
    @InjectRepository(AlertRule)
    private readonly alertRulesRepository: Repository<AlertRule>,
    private readonly usersService: UsersService,
    private readonly telegramService: TelegramService,
  ) {}

  async notify(product: Product, previous: PreviousPrice): Promise<void> {
    await this.deliver(product, previous, () =>
      this.alertRulesRepository.find({
        where: { productId: product.id, enabled: true, channel: AlertChannel.TELEGRAM },
      }),
    );
  }

  async checkNewRule(product: Product, rule: AlertRule): Promise<void> {
    if (product.status !== ProductStatus.ACTIVE || rule.channel !== AlertChannel.TELEGRAM) {
      return;
    }
    const unchanged = { price: Number(product.currentPrice), currency: product.currency };
    await this.deliver(product, unchanged, async () => [rule]);
  }

  private async deliver(
    product: Product,
    previous: PreviousPrice,
    loadRules: () => Promise<AlertRule[]>,
  ): Promise<void> {
    try {
      await this.sendTriggeredAlerts(product, previous, loadRules);
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'unknown';
      this.logger.error(`Alerts for product ${product.id} failed: ${reason}`);
    }
  }

  private async sendTriggeredAlerts(
    product: Product,
    previous: PreviousPrice,
    loadRules: () => Promise<AlertRule[]>,
  ): Promise<void> {
    if (product.currentPrice === null || !product.currency) {
      return;
    }
    const current: CurrentPrice = {
      price: Number(product.currentPrice),
      currency: product.currency,
    };

    const rules = await loadRules();
    const triggered = rules.filter((rule) => isRuleTriggered(rule, previous, current));
    if (triggered.length === 0) {
      return;
    }
    if (!this.telegramService.isConfigured) {
      this.logger.warn('TELEGRAM_BOT_TOKEN is not set, alerts were not sent');
      return;
    }
    const chatId = await this.usersService.findTelegramChatId(product.userId);
    if (!chatId) {
      return;
    }

    for (const rule of triggered) {
      const sent = await this.send(
        chatId,
        formatAlertMessage(rule, product, previous, current),
        rule.id,
      );
      await this.alertRulesRepository.update(rule.id, {
        lastTriggeredAt: sent ? new Date() : null,
      });
    }
  }

  private async send(chatId: string, text: string, ruleId: string): Promise<boolean> {
    try {
      await this.telegramService.sendMessage(chatId, text);
      return true;
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown';
      this.logger.error(`Alert rule ${ruleId}: ${reason}`);
      return false;
    }
  }
}
