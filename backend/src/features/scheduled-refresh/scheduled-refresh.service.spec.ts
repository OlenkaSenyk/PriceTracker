import { NotFoundException } from '@nestjs/common';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';
import type { ProductsService } from '@/features/products/products.service.js';
import { ScheduledRefreshService } from '@/features/scheduled-refresh/scheduled-refresh.service.js';
import type { ScrapingService } from '@/features/scraping/scraping.service.js';
import type { UsersService } from '@/features/users/users.service.js';

describe('ScheduledRefreshService', () => {
  const now = new Date('2026-01-01T12:00:00Z');
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

  const product = (id: string, userId: string, checkedHoursAgo: number, interval?: number) => ({
    id,
    userId,
    lastCheckedAt: hoursAgo(checkedHoursAgo),
    refreshIntervalHours: interval ?? null,
  });

  function createService(products: unknown[], refreshProduct: ScrapingService['refreshProduct']) {
    return new ScheduledRefreshService(
      { findNotPaused: async () => products } as unknown as ProductsService,
      { findRefreshIntervals: async () => new Map([['slow', 24]]) } as unknown as UsersService,
      { refreshProduct } as unknown as ScrapingService,
    );
  }

  it('prefers the product interval, then the user one, then the default', async () => {
    const refresh = vi.fn(async () => ({ status: ProductStatus.ACTIVE }));
    const service = createService(
      [
        product('own-interval', 'slow', 2, 1),
        product('user-interval', 'slow', 5),
        product('default-interval', 'no-profile', 5),
      ],
      refresh as unknown as ScrapingService['refreshProduct'],
    );

    const summary = await service.refreshDueProducts(now);

    expect(refresh.mock.calls).toEqual([
      ['slow', 'own-interval'],
      ['no-profile', 'default-interval'],
    ]);
    expect(summary).toMatchObject({ due: 2, updated: 2 });
  });

  it('keeps going after failures and counts each outcome', async () => {
    const refresh = async (_userId: string, id: string) => {
      if (id === 'deleted') throw new NotFoundException();
      if (id === 'broken') throw new Error('database is gone');
      return { status: id === 'unreadable' ? ProductStatus.ERROR : ProductStatus.ACTIVE };
    };
    const service = createService(
      ['deleted', 'broken', 'unreadable', 'fine'].map((id) => product(id, 'user', 10)),
      refresh as unknown as ScrapingService['refreshProduct'],
    );

    const summary = await service.refreshDueProducts(now);

    expect(summary).toEqual({ due: 4, updated: 1, scrapeFailed: 1, skipped: 1, crashed: 1 });
  });
});
