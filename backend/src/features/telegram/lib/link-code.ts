import { createHmac } from 'node:crypto';

const WINDOW_MS = 60 * 60 * 1000;

function signWindow(userId: string, secret: string, window: number): string {
  return createHmac('sha256', secret)
    .update(`telegram-link:${userId}:${window}`)
    .digest('base64url')
    .slice(0, 32);
}

export function createLinkCode(userId: string, secret: string, now: Date): string {
  return signWindow(userId, secret, Math.floor(now.getTime() / WINDOW_MS));
}

export function getValidLinkCodes(userId: string, secret: string, now: Date): string[] {
  const window = Math.floor(now.getTime() / WINDOW_MS);
  return [signWindow(userId, secret, window), signWindow(userId, secret, window - 1)];
}
