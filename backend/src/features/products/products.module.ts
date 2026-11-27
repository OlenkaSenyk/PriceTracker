import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@/features/auth/auth.module.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { ProductsController } from '@/features/products/products.controller.js';
import { ProductsService } from '@/features/products/products.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), AuthModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
