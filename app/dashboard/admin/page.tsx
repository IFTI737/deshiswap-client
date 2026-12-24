import type { Metadata } from 'next';
import { AdminOverview } from '@/components/dashboard/Overviews';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Overview' };

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Overview" description="The whole marketplace at a glance." />
      <AdminOverview />
    </>
  );
}
