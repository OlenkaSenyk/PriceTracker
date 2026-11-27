import 'express';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';

declare module 'express' {
  interface Request {
    user?: CurrentUserPayload;
  }
}
