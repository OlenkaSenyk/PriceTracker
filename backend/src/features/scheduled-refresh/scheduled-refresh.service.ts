import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import { ProductsService } from '@/features/products/products.service.js';
import { isDueForRefresh } from '@/features/scheduled-refresh/lib/is-due-for-refresh.js';
import type { RefreshSummary } from '@/features/scheduled-refresh/types/refresh-summary.type.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';
import { DEFAULT_REFRESH_INTERVAL_HOURS } from '@/features/users/constants/default-refresh-interval.js';
import { UsersService } from '@/features/users/users.service.js';

@Injectable()
export class ScheduledRefreshService {
  private readonly logger = new Logger(ScheduledRefreshService.name);

  constructor(
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
    private readonly scrapingService: ScrapingService,
  ) {}

  async refreshDueProducts(now = new Date()): Promise<RefreshSummary> {
    const dueProducts = await this.findDueProducts(now);
    const summary: RefreshSummary = {
      due: dueProducts.length,
      updated: 0,
      scrapeFailed: 0,
      skipped: 0,
      crashed: 0,
    };

    // One at a time, to stay polite to the shops.
    for (const { id, userId } of dueProducts) {
      try {
        const product = await this.scrapingService.refreshProduct(userId, id);
        if (product.status === ProductStatus.ERROR) {
          summary.scrapeFailed++;
        } else {
          summary.updated++;
        }
      } catch (error) {
        if (error instanceof NotFoundException) {
          summary.skipped++;
          continue;
        }
        summary.crashed++;
        this.logger.error(`Product ${id}: ${error instanceof Error ? error.name : 'unknown'}`);
      }
    }

    return summary;
  }

  private async findDueProducts(now: Date): Promise<Product[]> {
    const products = await this.productsService.findNotPaused();
    const userIds = [...new Set(products.map((product) => product.userId))];
    const userIntervals = await this.usersService.findRefreshIntervals(userIds);

    return products.filter((product) =>
      isDueForRefresh(
        product.lastCheckedAt,
        product.refreshIntervalHours ??
          userIntervals.get(product.userId) ??
          DEFAULT_REFRESH_INTERVAL_HOURS,
        now,
      ),
    );
  }
}
