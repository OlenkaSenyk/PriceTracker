import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { paginate } from '@/common/pagination/paginate.js';
import type { Paginated } from '@/common/pagination/paginated.type.js';
import { CreateProductDto } from '@/features/products/dto/create-product.dto.js';
import type { ListProductsQueryDto } from '@/features/products/dto/list-products-query.dto.js';
import { UpdateProductDto } from '@/features/products/dto/update-product.dto.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import { toSearchConditions } from '@/features/products/lib/to-search-conditions.js';
import type {
  ProductOption,
  ProductsOverview,
} from '@/features/products/types/products-overview.type.js';

const OVERVIEW_LIMIT = 5;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(userId: string, dto: CreateProductDto): Promise<Product> {
    const product = this.productsRepository.create({
      userId,
      url: dto.url,
      name: dto.name ?? null,
      targetPrice: dto.targetPrice != null ? String(dto.targetPrice) : null,
      refreshIntervalHours: dto.refreshIntervalHours ?? null,
      sourceDomain: new URL(dto.url).hostname,
    });
    return this.productsRepository.save(product);
  }

  findPage(userId: string, query: ListProductsQueryDto): Promise<Paginated<Product>> {
    return paginate(query, (skip, take) =>
      this.productsRepository.findAndCount({
        where: toSearchConditions(userId, query.search),
        order: { createdAt: 'DESC', id: 'DESC' },
        skip,
        take,
      }),
    );
  }

  findOptions(userId: string): Promise<ProductOption[]> {
    return this.productsRepository.find({
      select: { id: true, name: true, url: true },
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getOverview(userId: string): Promise<ProductsOverview> {
    const [total, active, deals, errors, recent] = await Promise.all([
      this.productsRepository.countBy({ userId }),
      this.productsRepository.countBy({ userId, status: ProductStatus.ACTIVE }),
      this.productsRepository
        .createQueryBuilder('product')
        .where('product.userId = :userId', { userId })
        .andWhere('product.currentPrice <= product.targetPrice')
        .orderBy('product.createdAt', 'DESC')
        .take(OVERVIEW_LIMIT)
        .getManyAndCount(),
      this.productsRepository.findAndCount({
        where: { userId, status: ProductStatus.ERROR },
        order: { createdAt: 'DESC' },
        take: OVERVIEW_LIMIT,
      }),
      this.productsRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: OVERVIEW_LIMIT,
      }),
    ]);

    return {
      total,
      active,
      deals: { items: deals[0], total: deals[1] },
      errors: { items: errors[0], total: errors[1] },
      recent,
    };
  }

  findNotPaused(): Promise<Product[]> {
    return this.productsRepository.find({
      where: { status: Not(ProductStatus.PAUSED) },
      order: { lastCheckedAt: { direction: 'ASC', nulls: 'FIRST' } },
    });
  }

  async findOne(userId: string, id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id, userId },
    });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async update(userId: string, id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(userId, id);
    if (dto.name !== undefined) {
      product.name = dto.name;
    }
    if (dto.targetPrice !== undefined) {
      product.targetPrice = String(dto.targetPrice);
    }
    if (dto.refreshIntervalHours !== undefined) {
      product.refreshIntervalHours = dto.refreshIntervalHours;
    }
    if (dto.status !== undefined) {
      product.status = dto.status;
    }
    return this.productsRepository.save(product);
  }

  async remove(userId: string, id: string): Promise<void> {
    const product = await this.findOne(userId, id);
    await this.productsRepository.remove(product);
  }

  markScrapeSuccess(
    product: Product,
    data: {
      price: string;
      currency: string;
      checkedAt: Date;
      name?: string;
      imageUrl?: string;
    },
  ): Promise<Product> {
    product.currentPrice = data.price;
    product.currency = data.currency;
    product.lastCheckedAt = data.checkedAt;
    product.status = ProductStatus.ACTIVE;
    product.lastError = null;
    if (data.name && !product.name) {
      product.name = data.name;
    }
    if (data.imageUrl) {
      product.imageUrl = data.imageUrl;
    }
    return this.productsRepository.save(product);
  }

  markScrapeError(product: Product, message: string): Promise<Product> {
    product.status = ProductStatus.ERROR;
    product.lastError = message;
    product.lastCheckedAt = new Date();
    return this.productsRepository.save(product);
  }
}
