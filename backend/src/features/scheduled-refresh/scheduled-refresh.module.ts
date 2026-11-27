import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '@/database/database.module.js';
import { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';
import { PriceHistoryService } from '@/features/price-history/price-history.service.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { ProductsService } from '@/features/products/products.service.js';
import { ScheduledRefreshService } from '@/features/scheduled-refresh/scheduled-refresh.service.js';
import { ScrapingService } from '@/features/scraping/scraping.service.js';
import { GenericCheerioStrategy } from '@/features/scraping/strategies/generic-cheerio.strategy.js';
import { UserProfile } from '@/features/users/entities/user-profile.entity.js';
import { UsersService } from '@/features/users/users.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    TypeOrmModule.forFeature([Product, PriceSnapshot, UserProfile]),
  ],
  providers: [
    ProductsService,
    PriceHistoryService,
    UsersService,
    ScrapingService,
    GenericCheerioStrategy,
    ScheduledRefreshService,
  ],
})
export class ScheduledRefreshModule {}
