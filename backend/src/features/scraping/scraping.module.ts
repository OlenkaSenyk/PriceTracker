import { Module } from '@nestjs/common';
import { AlertsModule } from '@/features/alerts/alerts.module.js';
import { AuthModule } from '@/features/auth/auth.module.js';
import { PriceHistoryModule } from '@/features/price-history/price-history.module.js';
import { ProductsModule } from '@/features/products/products.module.js';
import { GenericCheerioStrategy } from '@/features/scraping/strategies/generic-cheerio.strategy.js';
import { ScrapingController } from '@/features/scraping/scraping.controller.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';

@Module({
  imports: [AuthModule, ProductsModule, PriceHistoryModule, AlertsModule],
  controllers: [ScrapingController],
  providers: [ScrapingService, GenericCheerioStrategy],
  exports: [ScrapingService],
})
export class ScrapingModule {}
