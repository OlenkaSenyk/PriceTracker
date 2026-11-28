import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Request } from 'express';
import { getFullName } from '@/features/auth/lib/get-full-name.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private readonly supabase: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    this.supabase = createClient(
      this.configService.getOrThrow<string>('SUPABASE_URL'),
      this.configService.getOrThrow<string>('SUPABASE_ANON_KEY'),
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const claims = await this.readClaims(authHeader.slice('Bearer '.length));
    if (!claims?.sub || claims.role !== 'authenticated') {
      throw new UnauthorizedException('Invalid or expired token');
    }

    request.user = { id: claims.sub, fullName: getFullName(claims.user_metadata) };
    return true;
  }

  private async readClaims(token: string) {
    try {
      const { data } = await this.supabase.auth.getClaims(token);
      return data?.claims;
    } catch {
      return undefined;
    }
  }
}
