import { z } from 'zod';

const MAX_REFRESH_INTERVAL_HOURS = 24 * 7;

function isOptionalNumber(value: string | undefined) {
  return !value || !Number.isNaN(Number(value));
}

export const optionalPositiveNumber = z
  .string()
  .optional()
  .refine(isOptionalNumber, 'Має бути числом')
  .refine((value) => !value || Number(value) > 0, 'Має бути додатним числом');

export const optionalRefreshInterval = z
  .string()
  .optional()
  .refine(isOptionalNumber, 'Має бути числом')
  .refine(
    (value) => !value || (Number.isInteger(Number(value)) && Number(value) >= 1),
    'Мінімум 1 год',
  )
  .refine(
    (value) => !value || Number(value) <= MAX_REFRESH_INTERVAL_HOURS,
    `Максимум ${MAX_REFRESH_INTERVAL_HOURS} год`,
  );

export function toOptionalNumber(value: string | undefined) {
  return value ? Number(value) : undefined;
}

export function toNullableNumber(value: string | undefined) {
  return value ? Number(value) : null;
}
