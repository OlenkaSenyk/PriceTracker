import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProductsOverview,
  listProductOptions,
  listProducts,
  refreshProduct,
  updateProduct,
  type UpdateProductPayload,
} from '@/lib/api/products';
import { toastApiError } from '@/lib/toast';

const PRODUCTS_KEY = ['products'];
const PAGE_SIZE = 10;

export function useProductsPage(page: number, search: string) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, 'page', page, search],
    queryFn: () => listProducts({ page, pageSize: PAGE_SIZE, search }),
    placeholderData: keepPreviousData,
  });
}

export function useProductsOverview() {
  return useQuery({ queryKey: [...PRODUCTS_KEY, 'overview'], queryFn: getProductsOverview });
}

export function useProductOptions() {
  return useQuery({ queryKey: [...PRODUCTS_KEY, 'options'], queryFn: listProductOptions });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, id],
    queryFn: () => getProduct(id),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) =>
      updateProduct(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Товар видалено');
    },
    onError: (error) => toastApiError(error, 'Не вдалося видалити товар'),
  });
}

export function useRefreshProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshProduct,
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      queryClient.invalidateQueries({ queryKey: ['price-history', product.id] });
      if (product.status === 'error') {
        toast.error(`Не вдалося отримати ціну: ${product.lastError ?? 'невідома помилка'}`);
      } else {
        toast.success('Ціну оновлено');
      }
    },
    onError: (error) => toastApiError(error, 'Не вдалося оновити ціну'),
  });
}
