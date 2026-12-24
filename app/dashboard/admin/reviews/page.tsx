import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ReviewList } from '@/components/dashboard/ReviewList';

export const metadata: Metadata = { title: 'Reviews' };

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader title="Reviews" description="Remove reviews that are abusive or false." />
      <Suspense fallback={<TableSkeleton />}>
        <ReviewList view="admin" />
      </Suspense>
    </>
  );
}
