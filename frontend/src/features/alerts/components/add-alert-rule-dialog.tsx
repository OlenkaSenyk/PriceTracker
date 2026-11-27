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
import { useProducts } from '@/features/products/hooks/use-products';
import { toastApiError } from '@/lib/toast';
import { toOptionalNumber } from '@/lib/validation';

const RULE_TYPE_LABELS: Record<CreateAlertRuleFormValues['ruleType'], string> = {
  price_below: 'Ціна нижче порогу',
  percent_drop: 'Знижка на відсоток',
  any_change: 'Будь-яка зміна ціни',
};

export function AddAlertRuleDialog() {
  const [open, setOpen] = useState(false);
  const { data: products } = useProducts();
  const createAlertRule = useCreateAlertRule();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateAlertRuleFormValues>({
    resolver: zodResolver(createAlertRuleFormSchema),
    defaultValues: { channel: 'email', ruleType: 'price_below' },
  });

  const ruleType = useWatch({ control, name: 'ruleType' });

  async function onSubmit(values: CreateAlertRuleFormValues) {
    try {
      await createAlertRule.mutateAsync({
        productId: values.productId,
        payload: {
          ruleType: values.ruleType,
          thresholdValue: toOptionalNumber(values.thresholdValue),
          channel: values.channel,
        },
      });
      toast.success('Правило створено');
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
            Сповіщення поки не надсилаються автоматично — це запрацює, коли підключимо періодичну
            перевірку цін.
          </DialogDescription>
        </DialogHeader>
        <form
          id="add-alert-rule-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FormField id="productId" label="Товар" error={errors.productId?.message}>
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="productId" className="w-full">
                    <SelectValue placeholder="Обери товар" />
                  </SelectTrigger>
                  <SelectContent>
                    {(products ?? []).map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name ?? product.url}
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
                <Select value={field.value} onValueChange={field.onChange}>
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
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="channel" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="telegram">Telegram</SelectItem>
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
