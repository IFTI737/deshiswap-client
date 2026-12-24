import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { PaymentList } from '@/components/dashboard/PaymentList';

export const metadata: Metadata = { title: 'Transactions' };

export default function AdminTransactionsPage() {
  return (
    <>
      <PageHeader title="Transactions" description="Every payment on the platform." />
      <Suspense fallback={<TableSkeleton />}>
        <PaymentList view="admin" ordersPath="/dashboard/admin/orders" />
      </Suspense>
    </>
  );
}
