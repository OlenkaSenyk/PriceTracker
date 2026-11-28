import { applyDecorators, UseGuards } from '@nestjs/common';
import { UserThrottlerGuard } from '@/common/throttling/user-throttler.guard.js';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';

export const Authenticated = () =>
  applyDecorators(UseGuards(SupabaseAuthGuard, UserThrottlerGuard));
