import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminListings } from '@/components/admin/AdminListings';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { publicData } from '@/lib/api-server';
import type { Category } from '@/lib/api-types';

export const metadata: Metadata = { title: 'Listings' };

export default async function AdminListingsPage() {
  // Without categories only that filter stays empty.
  const categories = await publicData<Category[]>('/categories').catch(() => []);

  return (
    <>
      <PageHeader title="Listings" description="Approve, reject, feature or remove listings." />
      <Suspense fallback={<TableSkeleton />}>
        <AdminListings categories={categories} />
      </Suspense>
    </>
  );
}
