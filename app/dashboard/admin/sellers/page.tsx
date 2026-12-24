import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminSellers } from '@/components/admin/AdminSellers';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Sellers' };

export default function AdminSellersPage() {
  return (
    <>
      <PageHeader title="Sellers" description="Review applications and manage seller accounts." />
      <Suspense fallback={<TableSkeleton />}>
        <AdminSellers />
      </Suspense>
    </>
  );
}
