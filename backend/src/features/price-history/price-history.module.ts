import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@/features/auth/auth.module.js';
import { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';
import { PriceHistoryController } from '@/features/price-history/price-history.controller.js';
import { PriceHistoryService } from '@/features/price-history/price-history.service.js';
import { ProductsModule } from '@/features/products/products.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([PriceSnapshot]), AuthModule, ProductsModule],
  controllers: [PriceHistoryController],
  providers: [PriceHistoryService],
  exports: [PriceHistoryService],
})
export class PriceHistoryModule {}
