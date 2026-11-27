import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRulesController } from '@/features/alerts/alert-rules.controller.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { ProductAlertRulesController } from '@/features/alerts/product-alert-rules.controller.js';
import { AuthModule } from '@/features/auth/auth.module.js';
import { ProductsModule } from '@/features/products/products.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([AlertRule]), AuthModule, ProductsModule],
  controllers: [ProductAlertRulesController, AlertRulesController],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
