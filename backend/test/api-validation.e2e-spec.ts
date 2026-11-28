import { ValidationPipe, type ExecutionContext, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { RATE_LIMIT_OPTIONS } from '@/common/throttling/rate-limits.js';
import { AlertRulesController } from '@/features/alerts/alert-rules.controller.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { ProductAlertRulesController } from '@/features/alerts/product-alert-rules.controller.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { HealthController } from '@/features/health/health.controller.js';
import { PriceHistoryController } from '@/features/price-history/price-history.controller.js';
import { PriceHistoryService } from '@/features/price-history/price-history.service.js';
import { ProductsController } from '@/features/products/products.controller.js';
import { ProductsService } from '@/features/products/products.service.js';
import { ScrapingController } from '@/features/scraping/scraping.controller.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';

describe('API input validation (e2e)', () => {
  const id = '0b6f3c1e-8a4d-4c55-9a3e-1f2d6b7c8a90';
  const create = vi.fn(() => ({ id }));
  const findPage = vi.fn((..._args: unknown[]) => ({ items: [], total: 0 }));
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot(RATE_LIMIT_OPTIONS)],
      controllers: [
        HealthController,
        ProductsController,
        PriceHistoryController,
        ScrapingController,
        AlertRulesController,
        ProductAlertRulesController,
      ],
      providers: [
        {
          provide: ProductsService,
          useValue: {
            create,
            findOne: () => ({ id }),
            findPage,
            getOverview: () => ({ total: 0 }),
            findOptions: () => [],
          },
        },
        { provide: PriceHistoryService, useValue: { findPage, findChart: () => [] } },
        { provide: ScrapingService, useValue: { refreshProduct: () => ({ id }) } },
        { provide: AlertsService, useValue: { findPageForUser: findPage } },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const request = context.switchToHttp().getRequest();
          request.user = { id: request.headers['x-test-user'] ?? id };
          return true;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(() => app.close());

  it.each([
    ['get', '/products/abc'],
    ['patch', '/products/abc'],
    ['delete', '/products/abc'],
    ['get', '/products/abc/snapshots'],
    ['post', '/products/abc/refresh'],
    ['get', '/products/abc/alert-rules'],
    ['post', '/products/abc/alert-rules'],
    ['patch', '/alert-rules/abc'],
    ['delete', '/alert-rules/abc'],
  ] as const)('rejects a malformed id: %s %s', async (method, path) => {
    const response = await request(app.getHttpServer())[method](path);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('uuid');
  });

  const pagedRoutes = ['/products', '/alert-rules', `/products/${id}/snapshots`];

  it.each(pagedRoutes)('reads the page of %s as numbers with defaults', async (path) => {
    await request(app.getHttpServer()).get(path).expect(200);
    expect(findPage.mock.lastCall?.at(-1)).toMatchObject({ page: 1, pageSize: 10 });

    await request(app.getHttpServer()).get(`${path}?page=3&pageSize=5`).expect(200);
    expect(findPage.mock.lastCall?.at(-1)).toMatchObject({ page: 3, pageSize: 5 });
  });

  it.each(['page=0', 'page=abc', 'page=1.5', 'pageSize=0', 'pageSize=101'])(
    'rejects %s',
    async (query) => {
      for (const path of pagedRoutes) {
        await request(app.getHttpServer()).get(`${path}?${query}`).expect(400);
      }
    },
  );

  it.each(['/products/overview', '/products/options', `/products/${id}/snapshots/chart?range=7d`])(
    'serves %s',
    async (path) => {
      await request(app.getHttpServer()).get(path).expect(200);
    },
  );

  it('rejects an unknown history range', async () => {
    await request(app.getHttpServer()).get(`/products/${id}/snapshots?range=1y`).expect(400);
    await request(app.getHttpServer()).get(`/products/${id}/snapshots/chart?range=1y`).expect(400);
  });

  it('limits how often one user can refresh a price', async () => {
    const refresh = (user: string) =>
      request(app.getHttpServer()).post(`/products/${id}/refresh`).set('x-test-user', user);

    for (let attempt = 0; attempt < 10; attempt++) {
      await refresh('busy').expect(201);
    }

    const blocked = await refresh('busy').expect(429);
    expect(blocked.body.message).toContain('Забагато запитів');
    await refresh('calm').expect(201);
  });

  it('answers the health check', async () => {
    await request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' });
  });

  it('accepts a valid id', async () => {
    await request(app.getHttpServer()).get(`/products/${id}`).expect(200);
  });

  it.each(['ftp://example.com/item', 'file:///etc/passwd', 'javascript:alert(1)', 'example.com'])(
    'rejects the product url %s',
    async (url) => {
      await request(app.getHttpServer()).post('/products').send({ url }).expect(400);
      expect(create).not.toHaveBeenCalled();
    },
  );

  it('accepts a web product url', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ url: 'https://example.com/item' })
      .expect(201);
  });
});
