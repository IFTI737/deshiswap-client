import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TableSkeleton } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SellerListings } from '@/components/listing/SellerListings';
import { buttonVariants } from '@/components/ui/button';
import { requireApprovedSeller } from '@/lib/session';
import { PackagePlus } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = { title: 'My Listings' };

export default async function SellerListingsPage() {
  await requireApprovedSeller();

  return (
    <>
      <PageHeader title="My Listings" description="Every change is checked by an admin before buyers see it."
        action={
          <Link href="/dashboard/seller/listings/create" className={buttonVariants()}>
            <PackagePlus /> Create listing
          </Link>
        }
      />
      <Suspense fallback={<TableSkeleton />}>
        <SellerListings />
      </Suspense>
    </>
  );
}
