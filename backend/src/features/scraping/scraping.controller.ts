import { Controller, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';

@UseGuards(SupabaseAuthGuard)
@Controller('products/:productId')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Post('refresh')
  refresh(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.scrapingService.refreshProduct(user.id, productId);
  }
}
