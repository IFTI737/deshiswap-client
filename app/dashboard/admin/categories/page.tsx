import type { Metadata } from 'next';
import { AdminCategories } from '@/components/admin/AdminCategories';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Categories' };

export default function AdminCategoriesPage() {
  return (
    <>
      <PageHeader title="Categories" description="Create, edit and hide categories." />
      <AdminCategories />
    </>
  );
}
