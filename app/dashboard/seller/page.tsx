import type { Metadata } from 'next';
import { SellerOverview } from '@/components/dashboard/Overviews';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { requireApprovedSeller } from '@/lib/session';

export const metadata: Metadata = { title: 'Overview' };

export default async function SellerPage() {
  await requireApprovedSeller();

  return (
    <>
      <PageHeader title="Overview" description="Your listings, sales and shipments." />
      <SellerOverview />
    </>
  );
}
