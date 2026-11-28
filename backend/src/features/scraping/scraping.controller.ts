import { Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { OUTGOING_REQUEST_LIMIT } from '@/common/throttling/rate-limits.js';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { Authenticated } from '@/features/auth/decorators/authenticated.decorator.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';

@Authenticated()
@Controller('products/:productId')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Post('refresh')
  @Throttle(OUTGOING_REQUEST_LIMIT)
  refresh(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.scrapingService.refreshProduct(user.id, productId);
  }
}
