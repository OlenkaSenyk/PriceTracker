import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CREATE_LIMIT } from '@/common/throttling/rate-limits.js';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { Authenticated } from '@/features/auth/decorators/authenticated.decorator.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { CreateAlertRuleDto } from '@/features/alerts/dto/create-alert-rule.dto.js';

@Authenticated()
@Controller('products/:productId/alert-rules')
export class ProductAlertRulesController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
  @Throttle(CREATE_LIMIT)
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: CreateAlertRuleDto,
  ) {
    return this.alertsService.create(user.id, productId, dto);
  }

  @Get()
  findForProduct(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.alertsService.findForProduct(user.id, productId);
  }
}
