import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { PaymentList } from '@/components/dashboard/PaymentList';

export const metadata: Metadata = { title: 'Payments' };

export default function UserPaymentsPage() {
  return (
    <>
      <PageHeader title="Payments" description="Every card payment you made or started." />
      <Suspense fallback={<TableSkeleton />}>
        <PaymentList view="buyer" ordersPath="/dashboard/user/orders" />
      </Suspense>
    </>
  );
}
