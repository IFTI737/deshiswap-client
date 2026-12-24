import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';
import { Badge } from '@/components/shared/StatusBadge';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Listing } from '@/lib/api-types';
import { CONDITION_LABELS, formatPrice } from '@/lib/format';
import { WishlistButton } from './WishlistButton';

export function ListingCard({ listing }: { listing: Listing }) {
  const href = `/listings/${listing._id}`;

  return (
    <article className="group relative flex h-full flex-col rounded-card border bg-surface shadow-card transition-colors hover:border-primary/40">
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-4/3 overflow-hidden rounded-t-[inherit] bg-soft">
        <SafeImage
          src={listing.images[0]}
          alt=""
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 95vw"
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <WishlistButton listingId={listing._id} title={listing.title} className="absolute top-3 right-3" />
      <Badge className="absolute top-3 left-3 bg-ink text-white">{CONDITION_LABELS[listing.condition]}</Badge>

      <div className="flex flex-1 flex-col px-4 pb-4">
        <p className="price-tag relative -mt-4 -ml-1 self-start text-lg">{formatPrice(listing.price)}</p>
        <h3 className="mt-2.5 line-clamp-1 text-lg leading-snug font-semibold">
          <Link href={href} className="hover:text-primary">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{listing.description}</p>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted">
          <span className="truncate">{listing.categoryId?.name ?? 'Other'}</span>
          <span className="flex min-w-0 items-center gap-1">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </span>
        </div>
        <div className="mt-auto pt-4">
          <Link href={href} className={buttonVariants({ variant: 'outline', className: 'w-full' })}>
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ListingGrid({ listings }: { listings: Listing[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {listings.map((listing) => (
        <li key={listing._id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

export function ListingGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <span className="sr-only">Loading listings</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-card border bg-surface pb-4">
          <Skeleton className="aspect-4/3 rounded-b-none" />
          <div className="space-y-3 px-4 pt-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
