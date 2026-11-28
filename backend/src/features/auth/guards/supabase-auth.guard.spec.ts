import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { SupabaseAuthGuard } from '@/features/auth/guards/supabase-auth.guard.js';

const auth = vi.hoisted(() => ({
  getClaims: async (_token: string): Promise<unknown> => ({ data: null }),
}));

vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth }) }));

describe('SupabaseAuthGuard', () => {
  const guard = new SupabaseAuthGuard({ getOrThrow: () => 'test' } as unknown as ConfigService);
  const claims = { sub: 'user', role: 'authenticated', user_metadata: { full_name: 'Jane' } };

  function run(authorization?: string) {
    const request: { headers: object; user?: unknown } = { headers: { authorization } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    return { request, result: guard.canActivate(context) };
  }

  it('lets a verified user through', async () => {
    const tokens: string[] = [];
    auth.getClaims = async (token) => {
      tokens.push(token);
      return { data: { claims } };
    };

    const { request, result } = run('Bearer token');

    await expect(result).resolves.toBe(true);
    expect(tokens).toEqual(['token']);
    expect(request.user).toEqual({ id: 'user', fullName: 'Jane' });
  });

  it.each([
    ['the library rejects the token', async () => ({ data: null, error: new Error('expired') })],
    [
      'verification throws',
      async () => {
        throw new Error('network');
      },
    ],
    ['the token is not of a user', async () => ({ data: { claims: { role: 'anon' } } })],
    [
      'the role is not authenticated',
      async () => ({ data: { claims: { ...claims, role: 'service_role' } } }),
    ],
  ])('rejects the request when %s', async (_reason, verification) => {
    auth.getClaims = verification;

    await expect(run('Bearer token').result).rejects.toThrow(UnauthorizedException);
  });

  it('rejects a request without a bearer token', async () => {
    await expect(run().result).rejects.toThrow(UnauthorizedException);
  });
});
