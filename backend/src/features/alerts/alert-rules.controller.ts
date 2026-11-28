import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaginationQueryDto } from '@/common/pagination/pagination-query.dto.js';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { AlertsService } from '@/features/alerts/alerts.service.js';
import { UpdateAlertRuleDto } from '@/features/alerts/dto/update-alert-rule.dto.js';

@UseGuards(SupabaseAuthGuard)
@Controller('alert-rules')
export class AlertRulesController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  findPage(@CurrentUser() user: CurrentUserPayload, @Query() query: PaginationQueryDto) {
    return this.alertsService.findPageForUser(user.id, query);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAlertRuleDto,
  ) {
    return this.alertsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseUUIDPipe) id: string) {
    return this.alertsService.remove(user.id, id);
  }
}
