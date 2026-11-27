import { Controller, Delete, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { TelegramLinkService } from '@/features/telegram/telegram-link.service.js';

@UseGuards(SupabaseAuthGuard)
@Controller('telegram/link')
export class TelegramController {
  constructor(private readonly telegramLinkService: TelegramLinkService) {}

  @Post()
  create(@CurrentUser() user: CurrentUserPayload) {
    return this.telegramLinkService.createLink(user.id);
  }

  @Post('confirm')
  @HttpCode(200)
  confirm(@CurrentUser() user: CurrentUserPayload) {
    return this.telegramLinkService.confirm(user.id);
  }

  @Delete()
  @HttpCode(204)
  disconnect(@CurrentUser() user: CurrentUserPayload) {
    return this.telegramLinkService.disconnect(user.id);
  }
}
