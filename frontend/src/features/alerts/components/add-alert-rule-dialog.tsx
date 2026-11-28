'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateAlertRule } from '@/features/alerts/hooks/use-alert-rules';
import {
  createAlertRuleFormSchema,
  type CreateAlertRuleFormValues,
} from '@/features/alerts/schemas/alert-rule-schema';
import { useProductOptions } from '@/features/products/hooks/use-products';
import { toastApiError } from '@/lib/toast';
import { toOptionalNumber } from '@/lib/validation';

const RULE_TYPE_LABELS: Record<CreateAlertRuleFormValues['ruleType'], string> = {
  price_below: 'Ціна нижче порогу',
  percent_drop: 'Знижка на відсоток',
  any_change: 'Будь-яка зміна ціни',
};

const CHANNEL_LABELS: Record<CreateAlertRuleFormValues['channel'], string> = {
  telegram: 'Telegram',
  email: 'Email (пізніше)',
};

export function AddAlertRuleDialog() {
  const [open, setOpen] = useState(false);
  const { data: products, isError: isProductsError } = useProductOptions();
  const createAlertRule = useCreateAlertRule();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateAlertRuleFormValues>({
    resolver: zodResolver(createAlertRuleFormSchema),
    defaultValues: { channel: 'telegram', ruleType: 'price_below' },
  });

  const ruleType = useWatch({ control, name: 'ruleType' });
  const productItems = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name ?? product.url,
  }));

  async function onSubmit(values: CreateAlertRuleFormValues) {
    try {
      const rule = await createAlertRule.mutateAsync({
        productId: values.productId,
        payload: {
          ruleType: values.ruleType,
          thresholdValue: toOptionalNumber(values.thresholdValue),
          channel: values.channel,
        },
      });
      toast.success(
        rule.lastTriggeredAt
          ? 'Правило створено. Умова вже виконується, сповіщення надіслано'
          : 'Правило створено',
      );
      reset();
      setOpen(false);
    } catch (error) {
      toastApiError(error, 'Не вдалося створити правило');
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        Нове правило
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Нове правило сповіщення</DialogTitle>
          <DialogDescription>
            Правило перевіряється одразу та після кожного оновлення ціни.
          </DialogDescription>
        </DialogHeader>
        <form
          id="add-alert-rule-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FormField
            id="productId"
            label="Товар"
            error={
              isProductsError
                ? 'Не вдалося завантажити товари. Відкрий вікно ще раз'
                : errors.productId?.message
            }
          >
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <Select
                  items={productItems}
                  value={field.value ?? null}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger id="productId" className="w-full">
                    <SelectValue placeholder="Обери товар" />
                  </SelectTrigger>
                  <SelectContent>
                    {productItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField id="ruleType" label="Тип правила">
            <Controller
              control={control}
              name="ruleType"
              render={({ field }) => (
                <Select items={RULE_TYPE_LABELS} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="ruleType" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(RULE_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          {ruleType !== 'any_change' && (
            <FormField
              id="thresholdValue"
              label={ruleType === 'price_below' ? 'Поріг ціни' : 'Відсоток зниження'}
              hint={ruleType === 'percent_drop' ? 'Порівняно з попередньою перевіркою' : undefined}
              error={errors.thresholdValue?.message}
            >
              <Input
                id="thresholdValue"
                type="number"
                step="0.01"
                placeholder={ruleType === 'price_below' ? '50.00' : '10'}
                aria-invalid={!!errors.thresholdValue}
                {...register('thresholdValue')}
              />
            </FormField>
          )}
          <FormField id="channel" label="Канал сповіщення">
            <Controller
              control={control}
              name="channel"
              render={({ field }) => (
                <Select items={CHANNEL_LABELS} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="channel" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="telegram">{CHANNEL_LABELS.telegram}</SelectItem>
                    <SelectItem value="email" disabled>
                      {CHANNEL_LABELS.email}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
        </form>
        <DialogFooter>
          <Button type="submit" form="add-alert-rule-form" disabled={isSubmitting}>
            {isSubmitting ? 'Створюємо...' : 'Створити'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
