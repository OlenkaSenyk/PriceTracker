import { Suspense } from 'react';
import { PageHeader } from '@/components/page-header';
import { AddProductDialog } from '@/features/products/components/add-product-dialog';
import { ProductListTable } from '@/features/products/components/product-list-table';

export default function ProductsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Товари"
        description="Список товарів, ціни яких ти відстежуєш"
        action={<AddProductDialog />}
      />
      <Suspense>
        <ProductListTable />
      </Suspense>
    </div>
  );
}
