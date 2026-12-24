import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { PaymentList } from '@/components/dashboard/PaymentList';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Payments' };

const VIEWS = [
  ['seller', 'Money received', '/dashboard/seller/payments'],
  ['buyer', 'Money spent', '/dashboard/seller/payments?view=buyer'],
] as const;

export default async function SellerPaymentsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const view = (await searchParams).view === 'buyer' ? 'buyer' : 'seller';

  return (
    <>
      <PageHeader title="Payments" description="Money from your sales, and money you spent as a buyer." />
      <nav aria-label="Payment type" className="mb-4 flex gap-2">
        {VIEWS.map(([value, label, href]) => (
          <Link key={value} href={href} aria-current={view === value ? 'page' : undefined} className={buttonVariants({ variant: view === value ? 'default' : 'outline' })}>
            {label}
          </Link>
        ))}
      </nav>
      <Suspense key={view} fallback={<TableSkeleton />}>
        <PaymentList view={view} ordersPath="/dashboard/seller/orders" />
      </Suspense>
    </>
  );
}
