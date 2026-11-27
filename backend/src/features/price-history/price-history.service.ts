import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { ProductsService } from '@/features/products/products.service.js';
import type { Product } from '@/features/products/entities/product.entity.js';
import { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';
import { PriceHistoryRange } from '@/features/price-history/types/price-history-range.type.js';

const RANGE_HOURS: Record<Exclude<PriceHistoryRange, 'all'>, number> = {
  '24h': 24,
  '7d': 24 * 7,
  '30d': 24 * 30,
};

@Injectable()
export class PriceHistoryService {
  constructor(
    @InjectRepository(PriceSnapshot)
    private readonly snapshotsRepository: Repository<PriceSnapshot>,
    private readonly productsService: ProductsService,
  ) {}

  async findForProduct(
    userId: string,
    productId: string,
    range?: PriceHistoryRange,
  ): Promise<PriceSnapshot[]> {
    await this.productsService.findOne(userId, productId);

    const since = this.resolveSince(range);
    return this.snapshotsRepository.find({
      where: since ? { productId, checkedAt: MoreThanOrEqual(since) } : { productId },
      order: { checkedAt: 'ASC' },
    });
  }

  async record(
    product: Product,
    data: { price: string; currency: string; name?: string; imageUrl?: string },
  ): Promise<PriceSnapshot> {
    const snapshot = this.snapshotsRepository.create({
      productId: product.id,
      price: data.price,
      currency: data.currency,
    });
    await this.snapshotsRepository.save(snapshot);
    await this.productsService.markScrapeSuccess(product, {
      price: data.price,
      currency: data.currency,
      checkedAt: snapshot.checkedAt,
      name: data.name,
      imageUrl: data.imageUrl,
    });
    return snapshot;
  }

  private resolveSince(range?: PriceHistoryRange): Date | null {
    if (!range || range === 'all') {
      return null;
    }
    const hours = RANGE_HOURS[range];
    return new Date(Date.now() - hours * 60 * 60 * 1000);
  }
}
