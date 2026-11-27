import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@/features/auth/auth.module.js';
import { UserProfile } from '@/features/users/entities/user-profile.entity.js';
import { UsersController } from '@/features/users/users.controller.js';
import { UsersService } from '@/features/users/users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserProfile]), AuthModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
