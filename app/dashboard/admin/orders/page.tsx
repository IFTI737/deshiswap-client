import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { OrderList } from '@/components/order/OrderList';

export const metadata: Metadata = { title: 'Orders' };

export default function AdminOrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="All orders. Open one to answer a refund request." />
      <Suspense fallback={<TableSkeleton />}>
        <OrderList view="admin" detailsPath="/dashboard/admin/orders" />
      </Suspense>
    </>
  );
}
