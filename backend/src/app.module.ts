import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { RATE_LIMIT_OPTIONS } from './common/throttling/rate-limits.js';
import { DatabaseModule } from './database/database.module.js';
import { AlertsModule } from './features/alerts/alerts.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { HealthModule } from './features/health/health.module.js';
import { PriceHistoryModule } from './features/price-history/price-history.module.js';
import { ProductsModule } from './features/products/products.module.js';
import { ScrapingModule } from './features/scraping/scraping.module.js';
import { TelegramModule } from './features/telegram/telegram.module.js';
import { UsersModule } from './features/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot(RATE_LIMIT_OPTIONS),
    DatabaseModule,
    AuthModule,
    ProductsModule,
    UsersModule,
    PriceHistoryModule,
    ScrapingModule,
    AlertsModule,
    TelegramModule,
    HealthModule,
  ],
})
export class AppModule {}
