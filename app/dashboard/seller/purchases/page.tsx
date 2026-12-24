import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { OrderList } from '@/components/order/OrderList';

export const metadata: Metadata = { title: 'My Purchases' };

export default function SellerPurchasesPage() {
  return (
    <>
      <PageHeader title="My Purchases" description="Products you bought from other sellers." />
      <Suspense fallback={<TableSkeleton />}>
        <OrderList view="buyer" detailsPath="/dashboard/seller/orders" />
      </Suspense>
    </>
  );
}
