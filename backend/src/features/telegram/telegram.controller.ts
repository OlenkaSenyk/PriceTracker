import { Controller, Delete, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { OUTGOING_REQUEST_LIMIT } from '@/common/throttling/rate-limits.js';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { Authenticated } from '@/features/auth/decorators/authenticated.decorator.js';
import { TelegramLinkService } from '@/features/telegram/telegram-link.service.js';

@Authenticated()
@Controller('telegram/link')
export class TelegramController {
  constructor(private readonly telegramLinkService: TelegramLinkService) {}

  @Post()
  @Throttle(OUTGOING_REQUEST_LIMIT)
  create(@CurrentUser() user: CurrentUserPayload) {
    return this.telegramLinkService.createLink(user.id);
  }

  @Post('confirm')
  @Throttle(OUTGOING_REQUEST_LIMIT)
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
