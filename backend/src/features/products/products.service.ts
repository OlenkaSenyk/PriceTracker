import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreateProductDto } from '@/features/products/dto/create-product.dto.js';
import { UpdateProductDto } from '@/features/products/dto/update-product.dto.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';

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

  findAll(userId: string): Promise<Product[]> {
    return this.productsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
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
