import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { Authenticated } from '@/features/auth/decorators/authenticated.decorator.js';
import { UpdateUserProfileDto } from '@/features/users/dto/update-user-profile.dto.js';
import { UsersService } from '@/features/users/users.service.js';

@Authenticated()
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
