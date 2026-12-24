import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BrowseListings } from '@/components/listing/BrowseListings';
import { ListingGridSkeleton } from '@/components/listing/ListingCard';
import { PageIntro } from '@/components/shared/PageIntro';
import { publicData } from '@/lib/api-server';
import type { Category } from '@/lib/api-types';

export const metadata: Metadata = { title: 'Browse Listings' };
export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  // Without categories the page still works; only that filter stays empty.
  const categories = await publicData<Category[]>('/categories').catch(() => []);

  return (
    <>
      <PageIntro title="Browse listings" description="Every product here was approved by our team." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Suspense fallback={<ListingGridSkeleton />}>
          <BrowseListings categories={categories} />
        </Suspense>
      </div>
    </>
  );
}
