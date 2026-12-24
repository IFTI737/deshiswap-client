import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ReviewList } from '@/components/dashboard/ReviewList';

export const metadata: Metadata = { title: 'My Reviews' };

export default function SellerReviewsPage() {
  return (
    <>
      <PageHeader title="My Reviews" description="What you wrote about other sellers." />
      <Suspense fallback={<TableSkeleton />}>
        <ReviewList view="mine" />
      </Suspense>
    </>
  );
}
