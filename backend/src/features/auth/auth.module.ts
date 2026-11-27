import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';

@Module({
  providers: [SupabaseAuthGuard],
  exports: [SupabaseAuthGuard],
})
export class AuthModule {}
