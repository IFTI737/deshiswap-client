import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { OrderList } from '@/components/order/OrderList';
import { requireApprovedSeller } from '@/lib/session';

export const metadata: Metadata = { title: 'My Sales' };

export default async function SellerSalesPage() {
  await requireApprovedSeller();

  return (
    <>
      <PageHeader title="My Sales" description="Paid orders for your products." />
      <Suspense fallback={<TableSkeleton />}>
        <OrderList view="seller" detailsPath="/dashboard/seller/orders" />
      </Suspense>
    </>
  );
}
