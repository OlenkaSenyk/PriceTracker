'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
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
import { useUpdateProduct } from '@/features/products/hooks/use-products';
import {
  editProductFormSchema,
  type EditProductFormValues,
} from '@/features/products/schemas/product-schema';
import type { Product } from '@/features/products/types/product';
import { toastApiError } from '@/lib/toast';
import { toNullableNumber } from '@/lib/validation';

export function EditProductDialog({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const updateProduct = useUpdateProduct();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductFormSchema),
    values: {
      name: product.name ?? '',
      targetPrice: product.targetPrice ?? '',
      refreshIntervalHours: product.refreshIntervalHours?.toString() ?? '',
    },
  });

  async function onSubmit(values: EditProductFormValues) {
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        payload: {
          name: values.name?.trim() || null,
          targetPrice: toNullableNumber(values.targetPrice),
          refreshIntervalHours: toNullableNumber(values.refreshIntervalHours),
        },
      });
      toast.success('Товар оновлено');
      setOpen(false);
    } catch (error) {
      toastApiError(error, 'Не вдалося оновити товар');
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Pencil className="size-4" />
        Редагувати
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Редагувати товар</DialogTitle>
          <DialogDescription>Зміни назву, бажану ціну чи інтервал перевірки.</DialogDescription>
        </DialogHeader>
        <form
          id="edit-product-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FormField id="edit-name" label="Назва">
            <Input id="edit-name" placeholder="Своя назва товару" {...register('name')} />
          </FormField>
          <FormField id="edit-targetPrice" label="Бажана ціна" error={errors.targetPrice?.message}>
            <Input
              id="edit-targetPrice"
              type="number"
              step="0.01"
              aria-invalid={!!errors.targetPrice}
              {...register('targetPrice')}
            />
          </FormField>
          <FormField
            id="edit-refreshIntervalHours"
            label="Інтервал перевірки, год"
            error={errors.refreshIntervalHours?.message}
          >
            <Input
              id="edit-refreshIntervalHours"
              type="number"
              aria-invalid={!!errors.refreshIntervalHours}
              {...register('refreshIntervalHours')}
            />
          </FormField>
        </form>
        <DialogFooter>
          <Button type="submit" form="edit-product-form" disabled={isSubmitting}>
            {isSubmitting ? 'Зберігаємо...' : 'Зберегти'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
