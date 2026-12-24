import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminUsers } from '@/components/admin/AdminUsers';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Users' };

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader title="Users" description="Buyer accounts. You can ban them or make them sellers." />
      <Suspense fallback={<TableSkeleton />}>
        <AdminUsers role="user" />
      </Suspense>
    </>
  );
}
