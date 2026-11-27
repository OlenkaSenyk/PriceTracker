import { Module } from '@nestjs/common';
import { AuthModule } from '@/features/auth/auth.module.js';
import { TelegramLinkService } from '@/features/telegram/telegram-link.service.js';
import { TelegramController } from '@/features/telegram/telegram.controller.js';
import { TelegramService } from '@/features/telegram/telegram.service.js';
import { UsersModule } from '@/features/users/users.module.js';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [TelegramController],
  providers: [TelegramService, TelegramLinkService],
  exports: [TelegramService],
})
export class TelegramModule {}
