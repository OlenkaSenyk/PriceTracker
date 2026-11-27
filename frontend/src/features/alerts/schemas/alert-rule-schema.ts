import { z } from 'zod';

export const createAlertRuleFormSchema = z
  .object({
    productId: z.string().min(1, 'Обери товар'),
    ruleType: z.enum(['price_below', 'percent_drop', 'any_change']),
    thresholdValue: z.string().optional(),
    channel: z.enum(['email', 'telegram']),
  })
  .refine(
    (data) =>
      data.ruleType === 'any_change' ||
      (!!data.thresholdValue &&
        !Number.isNaN(Number(data.thresholdValue)) &&
        Number(data.thresholdValue) > 0),
    { message: 'Вкажи поріг', path: ['thresholdValue'] },
  );

export type CreateAlertRuleFormValues = z.infer<typeof createAlertRuleFormSchema>;
