import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ListingForm } from '@/components/listing/ListingForm';
import { publicData } from '@/lib/api-server';
import type { Category } from '@/lib/api-types';
import { requireApprovedSeller } from '@/lib/session';

export const metadata: Metadata = { title: 'Create Listing' };

export default async function SellerListingsCreatePage() {
  await requireApprovedSeller();
  const categories = await publicData<Category[]>('/categories');

  return (
    <>
      <PageHeader title="Create Listing" description="Good photos and an honest description sell faster." />
      <ListingForm categories={categories} />
    </>
  );
}
