'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { useCreateProduct, useRefreshProduct } from '@/features/products/hooks/use-products';
import {
  createProductFormSchema,
  type CreateProductFormValues,
} from '@/features/products/schemas/product-schema';
import { toastApiError } from '@/lib/toast';
import { toOptionalNumber } from '@/lib/validation';

export function AddProductDialog() {
  const [open, setOpen] = useState(false);
  const createProduct = useCreateProduct();
  const refreshProduct = useRefreshProduct();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductFormSchema),
  });

  async function onSubmit(values: CreateProductFormValues) {
    try {
      const product = await createProduct.mutateAsync({
        url: values.url,
        name: values.name || undefined,
        targetPrice: toOptionalNumber(values.targetPrice),
        refreshIntervalHours: toOptionalNumber(values.refreshIntervalHours),
      });
      toast.success('Товар додано, отримуємо ціну...');
      reset();
      setOpen(false);
      refreshProduct.mutate(product.id);
    } catch (error) {
      toastApiError(error, 'Не вдалося додати товар');
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        Додати товар
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Новий товар</DialogTitle>
          <DialogDescription>
            Встав посилання на сторінку товару — ціну підтягнемо автоматично.
          </DialogDescription>
        </DialogHeader>
        <form
          id="add-product-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FormField id="url" label="Посилання на товар" error={errors.url?.message}>
            <Input
              id="url"
              placeholder="https://example.com/product/123"
              aria-invalid={!!errors.url}
              {...register('url')}
            />
          </FormField>
          <FormField id="name" label="Назва (опційно)">
            <Input id="name" placeholder="Своя назва товару" {...register('name')} />
          </FormField>
          <FormField
            id="targetPrice"
            label="Бажана ціна (опційно)"
            error={errors.targetPrice?.message}
          >
            <Input
              id="targetPrice"
              type="number"
              step="0.01"
              placeholder="0.00"
              aria-invalid={!!errors.targetPrice}
              {...register('targetPrice')}
            />
          </FormField>
          <FormField
            id="refreshIntervalHours"
            label="Інтервал перевірки, год (опційно)"
            error={errors.refreshIntervalHours?.message}
          >
            <Input
              id="refreshIntervalHours"
              type="number"
              placeholder="4"
              aria-invalid={!!errors.refreshIntervalHours}
              {...register('refreshIntervalHours')}
            />
          </FormField>
        </form>
        <DialogFooter>
          <Button type="submit" form="add-product-form" disabled={isSubmitting}>
            {isSubmitting ? 'Додаємо...' : 'Додати'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
