import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { OrderList } from '@/components/order/OrderList';

export const metadata: Metadata = { title: 'My Orders' };

export default function UserOrdersPage() {
  return (
    <>
      <PageHeader title="My Orders" description="Track, pay and review what you bought." />
      <Suspense fallback={<TableSkeleton />}>
        <OrderList view="buyer" detailsPath="/dashboard/user/orders" />
      </Suspense>
    </>
  );
}
