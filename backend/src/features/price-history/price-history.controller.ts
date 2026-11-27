import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { GetPriceHistoryQueryDto } from '@/features/price-history/dto/get-price-history-query.dto.js';
import { PriceHistoryService } from '@/features/price-history/price-history.service.js';

@UseGuards(SupabaseAuthGuard)
@Controller('products/:productId/snapshots')
export class PriceHistoryController {
  constructor(private readonly priceHistoryService: PriceHistoryService) {}

  @Get()
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query() query: GetPriceHistoryQueryDto,
  ) {
    return this.priceHistoryService.findForProduct(user.id, productId, query.range);
  }
}
