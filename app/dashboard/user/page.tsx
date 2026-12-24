import type { Metadata } from 'next';
import { BuyerOverview } from '@/components/dashboard/Overviews';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Overview' };

export default function UserPage() {
  return (
    <>
      <PageHeader title="Overview" description="Your orders, spending and reviews." />
      <BuyerOverview />
    </>
  );
}
