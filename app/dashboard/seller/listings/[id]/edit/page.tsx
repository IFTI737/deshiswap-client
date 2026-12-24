import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { EditListing } from '@/components/listing/EditListing';
import { publicData } from '@/lib/api-server';
import type { Category } from '@/lib/api-types';
import { requireApprovedSeller } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit Listing' };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireApprovedSeller();
  const [{ id }, categories] = await Promise.all([params, publicData<Category[]>('/categories')]);

  return (
    <>
      <PageHeader title="Edit Listing" description="After saving, the listing is hidden until an admin approves it again." />
      <EditListing id={id} categories={categories} />
    </>
  );
}
