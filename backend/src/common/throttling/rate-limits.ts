import type { ThrottlerModuleOptions } from '@nestjs/throttler';

const MINUTE_MS = 60_000;

export const RATE_LIMIT_OPTIONS: ThrottlerModuleOptions = {
  throttlers: [{ ttl: MINUTE_MS, limit: 120 }],
  errorMessage: 'Забагато запитів. Спробуй за хвилину',
};

export const OUTGOING_REQUEST_LIMIT = { default: { ttl: MINUTE_MS, limit: 10 } };

export const CREATE_LIMIT = { default: { ttl: MINUTE_MS, limit: 20 } };
