import { Injectable } from '@nestjs/common';
import { AlertNotifierService } from '@/features/alerts/alert-notifier.service.js';
import { GenericCheerioStrategy } from '@/features/scraping/strategies/generic-cheerio.strategy.js';
import type { ScrapeResult } from '@/features/scraping/types/scrape-result.type.js';
import { PriceHistoryService } from '@/features/price-history/price-history.service.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { ProductsService } from '@/features/products/products.service.js';

@Injectable()
export class ScrapingService {
  constructor(
    private readonly cheerioStrategy: GenericCheerioStrategy,
    private readonly productsService: ProductsService,
    private readonly priceHistoryService: PriceHistoryService,
    private readonly alertNotifierService: AlertNotifierService,
  ) {}

  scrape(url: string): Promise<ScrapeResult> {
    return this.cheerioStrategy.scrape(url);
  }

  async refreshProduct(userId: string, productId: string): Promise<Product> {
    const product = await this.productsService.findOne(userId, productId);
    const previous = {
      price: product.currentPrice === null ? null : Number(product.currentPrice),
      currency: product.currency,
    };
    try {
      const result = await this.scrape(product.url);
      await this.priceHistoryService.record(product, {
        price: result.price.toString(),
        currency: result.currency,
        name: result.name,
        imageUrl: result.imageUrl,
      });
    } catch (error) {
      await this.productsService.markScrapeError(
        product,
        error instanceof Error ? error.message : 'Unknown scraping error',
      );
      return this.productsService.findOne(userId, productId);
    }
    const updated = await this.productsService.findOne(userId, productId);
    await this.alertNotifierService.notify(updated, previous);
    return updated;
  }
}
