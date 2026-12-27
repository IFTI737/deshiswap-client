import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';
import type { Listing } from '@/lib/api-types';
import { CONDITION_LABELS, formatPrice } from '@/lib/format';

export function AssistantListing({ listing, onOpen }: { listing: Listing; onOpen: () => void }) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      onClick={onOpen}
      className="flex gap-3 rounded-lg border bg-surface p-2 transition-colors hover:border-primary/50"
    >
      <span className="relative size-20 shrink-0 overflow-hidden rounded-md bg-soft">
        <SafeImage src={listing.images[0]} alt="" sizes="80px" />
      </span>
      <span className="flex min-w-0 flex-col items-start">
        <span className="line-clamp-1 font-semibold">{listing.title}</span>
        <span className="mt-0.5 flex max-w-full items-center gap-1 text-[0.8125rem] text-muted">
          {CONDITION_LABELS[listing.condition]}
          <MapPin aria-hidden className="ml-1 size-3.5 shrink-0" />
          <span className="truncate">{listing.location}</span>
        </span>
        <span className="price-tag mt-auto -ml-1 text-sm">{formatPrice(listing.price)}</span>
      </span>
    </Link>
  );
}
