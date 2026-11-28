import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { paginate } from '@/common/pagination/paginate.js';
import type { Paginated } from '@/common/pagination/paginated.type.js';
import type { ListSnapshotsQueryDto } from '@/features/price-history/dto/list-snapshots-query.dto.js';
import { downsample } from '@/features/price-history/lib/downsample.js';
import type { ChartPoint } from '@/features/price-history/types/chart-point.type.js';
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

  async findPage(
    userId: string,
    productId: string,
    query: ListSnapshotsQueryDto,
  ): Promise<Paginated<PriceSnapshot>> {
    await this.productsService.findOne(userId, productId);

    return paginate(query, (skip, take) =>
      this.snapshotsRepository.findAndCount({
        where: this.inRange(productId, query.range),
        order: { checkedAt: 'DESC', id: 'DESC' },
        skip,
        take,
      }),
    );
  }

  async findChart(
    userId: string,
    productId: string,
    range?: PriceHistoryRange,
  ): Promise<ChartPoint[]> {
    await this.productsService.findOne(userId, productId);

    const points = await this.snapshotsRepository.find({
      select: { id: true, price: true, checkedAt: true },
      where: this.inRange(productId, range),
      order: { checkedAt: 'ASC', id: 'ASC' },
    });
    return downsample(points);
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

  private inRange(productId: string, range?: PriceHistoryRange) {
    if (!range || range === 'all') {
      return { productId };
    }
    const since = new Date(Date.now() - RANGE_HOURS[range] * 60 * 60 * 1000);
    return { productId, checkedAt: MoreThanOrEqual(since) };
  }
}
