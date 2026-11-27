import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';
import { UpdateUserProfileDto } from '@/features/users/dto/update-user-profile.dto.js';
import { UsersService } from '@/features/users/users.service.js';

@UseGuards(SupabaseAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  me(@CurrentUser() user: CurrentUserPayload) {
    return this.usersService.getOrCreateProfile(user.id, user.fullName);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: CurrentUserPayload, @Body() dto: UpdateUserProfileDto) {
    return this.usersService.updateProfile(user.id, dto);
  }
}
