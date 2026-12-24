'use client';

import { ErrorState } from '@/components/shared/StateMessage';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category, ListingCondition } from '@/lib/api-types';
import { useApi } from '@/lib/use-api';
import { ListingForm } from './ListingForm';

interface OwnListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  status: string;
  rejectionReason: string | null;
}

export function EditListing({ id, categories }: { id: string; categories: Category[] }) {
  const { data, error, isLoading, reload } = useApi<OwnListing>(`/seller/listings/${id}`);

  if (isLoading) return <Skeleton className="h-[36rem] max-w-3xl rounded-card" />;
  if (error || !data) return <ErrorState message={error ?? 'Listing not found'} onRetry={reload} />;
  if (data.status === 'sold') return <ErrorState message="This product is sold, so its listing cannot be changed any more." />;

  const { title, description, images, price, categoryId, condition, location } = data;
  return (
    <div className="space-y-4">
      {data.rejectionReason ? (
        <p className="max-w-3xl rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger">Rejected: {data.rejectionReason}</p>
      ) : null}
      <ListingForm
        categories={categories}
        listing={{ id, values: { title, description, images, price: String(price), categoryId, condition, location } }}
      />
    </div>
  );
}
