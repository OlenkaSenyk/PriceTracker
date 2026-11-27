import { z } from 'zod';
import { optionalPositiveNumber, optionalRefreshInterval } from '@/lib/validation';

export const createProductFormSchema = z.object({
  url: z.string().url('Введіть коректне посилання'),
  name: z.string().optional(),
  targetPrice: optionalPositiveNumber,
  refreshIntervalHours: optionalRefreshInterval,
});

export type CreateProductFormValues = z.infer<typeof createProductFormSchema>;

export const editProductFormSchema = createProductFormSchema.omit({
  url: true,
});

export type EditProductFormValues = z.infer<typeof editProductFormSchema>;
