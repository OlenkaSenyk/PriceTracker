const MAX_LENGTH = 255;

export function getFullName(metadata: Record<string, unknown> | undefined): string | undefined {
  const value = metadata?.full_name;
  if (typeof value !== 'string') {
    return undefined;
  }
  return value.trim().slice(0, MAX_LENGTH) || undefined;
}
