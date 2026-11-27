import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertNotifierService } from '@/features/alerts/alert-notifier.service.js';
import { AlertRulesController } from '@/features/alerts/alert-rules.controller.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { ProductAlertRulesController } from '@/features/alerts/product-alert-rules.controller.js';
import { AuthModule } from '@/features/auth/auth.module.js';
import { ProductsModule } from '@/features/products/products.module.js';
import { TelegramModule } from '@/features/telegram/telegram.module.js';
import { UsersModule } from '@/features/users/users.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlertRule]),
    AuthModule,
    ProductsModule,
    UsersModule,
    TelegramModule,
  ],
  controllers: [ProductAlertRulesController, AlertRulesController],
  providers: [AlertsService, AlertNotifierService],
  exports: [AlertsService, AlertNotifierService],
})
export class AlertsModule {}
