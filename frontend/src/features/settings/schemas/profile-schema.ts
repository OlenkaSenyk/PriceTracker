import { z } from 'zod';
import { optionalRefreshInterval } from '@/lib/validation';

export const profileFormSchema = z.object({
  displayName: z.string().optional(),
  defaultCurrency: z
    .string()
    .optional()
    .refine((value) => !value || /^[A-Za-z]{3}$/.test(value), 'Код валюти — 3 літери (напр. USD)'),
  timezone: z.string().optional(),
  defaultRefreshIntervalHours: optionalRefreshInterval,
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
