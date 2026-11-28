import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { paginate } from '@/common/pagination/paginate.js';
import type { Paginated } from '@/common/pagination/paginated.type.js';
import type { PaginationQueryDto } from '@/common/pagination/pagination-query.dto.js';
import { AlertNotifierService } from '@/features/alerts/alert-notifier.service.js';
import { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { CreateAlertRuleDto } from '@/features/alerts/dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from '@/features/alerts/dto/update-alert-rule.dto.js';
import { ProductsService } from '@/features/products/products.service.js';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(AlertRule)
    private readonly alertRulesRepository: Repository<AlertRule>,
    private readonly productsService: ProductsService,
    private readonly alertNotifierService: AlertNotifierService,
  ) {}

  async create(userId: string, productId: string, dto: CreateAlertRuleDto): Promise<AlertRule> {
    const product = await this.productsService.findOne(userId, productId);

    const rule = await this.alertRulesRepository.save(
      this.alertRulesRepository.create({
        productId,
        ruleType: dto.ruleType,
        thresholdValue: dto.thresholdValue != null ? String(dto.thresholdValue) : null,
        channel: dto.channel,
      }),
    );
    await this.alertNotifierService.checkNewRule(product, rule);
    return this.findOne(userId, rule.id);
  }

  async findForProduct(userId: string, productId: string): Promise<AlertRule[]> {
    await this.productsService.findOne(userId, productId);
    return this.alertRulesRepository.find({
      where: { productId },
      order: { createdAt: 'DESC' },
    });
  }

  findPageForUser(userId: string, query: PaginationQueryDto): Promise<Paginated<AlertRule>> {
    return paginate(query, (skip, take) =>
      this.alertRulesRepository.findAndCount({
        where: { product: { userId } },
        relations: { product: true },
        order: { createdAt: 'DESC', id: 'DESC' },
        skip,
        take,
      }),
    );
  }

  async findOne(userId: string, id: string): Promise<AlertRule> {
    const rule = await this.alertRulesRepository.findOne({
      where: { id, product: { userId } },
      relations: { product: true },
    });
    if (!rule) {
      throw new NotFoundException(`Alert rule ${id} not found`);
    }
    return rule;
  }

  async update(userId: string, id: string, dto: UpdateAlertRuleDto): Promise<AlertRule> {
    const rule = await this.findOne(userId, id);
    const thresholdChanged =
      dto.thresholdValue !== undefined && dto.thresholdValue !== Number(rule.thresholdValue);
    if (thresholdChanged || (dto.enabled === true && !rule.enabled)) {
      rule.lastTriggeredAt = null;
    }
    if (dto.thresholdValue !== undefined) {
      rule.thresholdValue = String(dto.thresholdValue);
    }
    if (dto.channel !== undefined) {
      rule.channel = dto.channel;
    }
    if (dto.enabled !== undefined) {
      rule.enabled = dto.enabled;
    }
    return this.alertRulesRepository.save(rule);
  }

  async remove(userId: string, id: string): Promise<void> {
    const rule = await this.findOne(userId, id);
    await this.alertRulesRepository.remove(rule);
  }
}
