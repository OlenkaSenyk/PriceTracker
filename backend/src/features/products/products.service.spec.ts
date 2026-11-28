import type { Repository } from 'typeorm';
import type { Product } from '@/features/products/entities/product.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import { ProductsService } from '@/features/products/products.service.js';

describe('ProductsService', () => {
  const stored = {
    id: 'product',
    userId: 'user',
    name: 'Own name',
    targetPrice: '100',
    refreshIntervalHours: 8,
    status: ProductStatus.ACTIVE,
    lastError: null,
  };

  function setup(changes: Partial<Product> = {}) {
    const save = vi.fn(async (product: Product) => product);
    const service = new ProductsService({
      findOne: async () => ({ ...stored, ...changes }),
      save,
    } as unknown as Repository<Product>);
    return { service, save };
  }

  const check = { price: '90', currency: 'PLN', checkedAt: new Date(), name: 'Shop name' };
  const outdated = stored as Product;

  describe('after a price check', () => {
    it.each([
      [ProductStatus.ACTIVE, ProductStatus.ACTIVE],
      [ProductStatus.ERROR, ProductStatus.ACTIVE],
      [ProductStatus.PAUSED, ProductStatus.PAUSED],
    ])('turns %s into %s on success', async (status, expected) => {
      const { service } = setup({ status });

      await expect(service.markScrapeSuccess(outdated, check)).resolves.toMatchObject({
        status: expected,
        currentPrice: '90',
        lastError: null,
      });
    });

    it.each([
      [ProductStatus.ACTIVE, ProductStatus.ERROR],
      [ProductStatus.PAUSED, ProductStatus.PAUSED],
    ])('turns %s into %s on failure', async (status, expected) => {
      const { service } = setup({ status });

      await expect(service.markScrapeError(outdated, 'no price')).resolves.toMatchObject({
        status: expected,
        lastError: 'no price',
      });
    });

    it('keeps changes made while the page was loading', async () => {
      const { service } = setup({ name: 'Renamed meanwhile', status: ProductStatus.PAUSED });

      await expect(service.markScrapeSuccess(outdated, check)).resolves.toMatchObject({
        name: 'Renamed meanwhile',
        status: ProductStatus.PAUSED,
      });
    });
  });

  describe('update', () => {
    it('clears the optional values sent as null', async () => {
      const { service } = setup();

      await expect(
        service.update('user', 'product', {
          name: null,
          targetPrice: null,
          refreshIntervalHours: null,
        }),
      ).resolves.toMatchObject({ name: null, targetPrice: null, refreshIntervalHours: null });
    });

    it('keeps the values that were not sent', async () => {
      const { service } = setup();

      await expect(service.update('user', 'product', {})).resolves.toMatchObject({
        name: 'Own name',
        targetPrice: '100',
        refreshIntervalHours: 8,
        status: ProductStatus.ACTIVE,
      });
    });
  });
});
