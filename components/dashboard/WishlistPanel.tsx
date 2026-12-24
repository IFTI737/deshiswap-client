'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { ListingGrid, ListingGridSkeleton } from '@/components/listing/ListingCard';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { buttonVariants } from '@/components/ui/button';
import type { Listing } from '@/lib/api-types';
import { useApi } from '@/lib/use-api';
import { useWishlist } from '@/lib/wishlist';

export function WishlistPanel() {
  const { data, error, isLoading, reload } = useApi<Listing[]>('/users/me/wishlist');
  const { isSaved, isReady } = useWishlist();

  if (isLoading || !isReady) return <ListingGridSkeleton count={4} />;
  if (error || !data) return <ErrorState message={error ?? 'Your wishlist could not be loaded'} onRetry={reload} />;

  // A listing disappears as soon as its heart is switched off.
  const saved = data.filter((listing) => isSaved(listing._id));
  return saved.length > 0 ? (
    <ListingGrid listings={saved} />
  ) : (
    <EmptyState
      icon={Heart}
      title="Nothing saved yet"
      description="Press the heart on a listing to keep it here. We tell you when its price drops."
      action={
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
      }
    />
  );
}
