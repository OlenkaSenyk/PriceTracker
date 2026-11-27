import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { CreateAlertRuleDto } from '@/features/alerts/dto/create-alert-rule.dto.js';

@UseGuards(SupabaseAuthGuard)
@Controller('products/:productId/alert-rules')
export class ProductAlertRulesController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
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
