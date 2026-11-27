import { ValidationPipe, type ExecutionContext, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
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
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      controllers: [
        HealthController,
        ProductsController,
        PriceHistoryController,
        ScrapingController,
        AlertRulesController,
        ProductAlertRulesController,
      ],
      providers: [
        { provide: ProductsService, useValue: { create, findOne: () => ({ id }) } },
        { provide: PriceHistoryService, useValue: {} },
        { provide: ScrapingService, useValue: {} },
        { provide: AlertsService, useValue: {} },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          context.switchToHttp().getRequest().user = { id };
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
