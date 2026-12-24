'use client';

import { useState } from 'react';
import { Check, Star, Tags, Trash2, X } from 'lucide-react';
import { ProductCell, type Column } from '@/components/dashboard/DataTable';
import { ResourceList } from '@/components/dashboard/ResourceList';
import { LISTING_STATUS_OPTIONS } from '@/components/listing/SellerListings';
import { SafeImage } from '@/components/shared/SafeImage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog } from '@/components/ui/dialog';
import { apiSend } from '@/lib/api';
import type { Category, ManagedListing } from '@/lib/api-types';
import { CONDITION_LABELS, formatDate, formatPrice } from '@/lib/format';
import { runAction } from '@/lib/run-action';
import { cn } from '@/lib/utils';

type Step = 'view' | 'approve' | 'reject' | 'remove';

const sellerName = ({ sellerId }: ManagedListing) =>
  typeof sellerId === 'object' ? (sellerId?.businessName ?? sellerId?.name ?? 'Deleted user') : 'Unknown';

export function AdminListings({ categories }: { categories: Category[] }) {
  const [current, setCurrent] = useState<{ listing: ManagedListing; step: Step; reload: () => void } | null>(null);
  const close = () => setCurrent(null);

  const columns = (reload: () => void): Column<ManagedListing>[] => {
    const open = (listing: ManagedListing, step: Step) => setCurrent({ listing, step, reload });

    return [
      {
        header: 'Product',
        cell: (listing) => (
          <ProductCell
            image={<SafeImage src={listing.images[0]} alt="" sizes="48px" />}
            title={
              <button type="button" onClick={() => open(listing, 'view')} className="text-left hover:text-primary hover:underline">
                {listing.title}
              </button>
            }
          >
            {listing.categoryId?.name} · {formatDate(listing.createdAt)}
          </ProductCell>
        ),
      },
      { header: 'Seller', cell: sellerName },
      { header: 'Price', cell: (listing) => <span className="font-semibold tabular-nums">{formatPrice(listing.price)}</span> },
      { header: 'Views', cell: (listing) => <span className="tabular-nums">{listing.views}</span> },
      { header: 'Status', cell: (listing) => <StatusBadge status={listing.status} /> },
      {
        header: 'Action',
        cell: (listing) => (
          <span className="inline-flex flex-wrap justify-end gap-2 lg:justify-start">
            {listing.status === 'pending' || listing.status === 'rejected' ? (
              <Button size="sm" onClick={() => open(listing, 'approve')}>
                <Check /> Approve
              </Button>
            ) : null}
            {listing.status === 'pending' ? (
              <Button size="sm" variant="danger-outline" onClick={() => open(listing, 'reject')}>
                <X /> Reject
              </Button>
            ) : null}
            {listing.status === 'approved' ? (
              <Button
                size="sm"
                variant="outline"
                aria-pressed={listing.isFeatured}
                onClick={() =>
                  runAction(
                    () => apiSend('PATCH', `/admin/listings/${listing._id}/featured`, { isFeatured: !listing.isFeatured }),
                    listing.isFeatured ? 'Removed from featured' : 'Listing is now featured',
                    reload
                  )
                }
              >
                <Star className={cn(listing.isFeatured && 'fill-marigold text-marigold')} /> {listing.isFeatured ? 'Unfeature' : 'Feature'}
              </Button>
            ) : null}
            {listing.status === 'sold' ? null : (
              <Button size="sm" variant="danger-outline" aria-label={`Remove ${listing.title}`} onClick={() => open(listing, 'remove')}>
                <Trash2 /> Remove
              </Button>
            )}
          </span>
        ),
      },
    ];
  };

  return (
    <>
      <ResourceList<ManagedListing>
        endpoint="/admin/listings"
        itemName="listing"
        columns={columns}
        searchPlaceholder="Listing title"
        filters={[
          { name: 'status', label: 'Status', options: LISTING_STATUS_OPTIONS },
          { name: 'category', label: 'Category', options: categories.map((category) => [category._id, category.name] as const) },
          {
            name: 'sort',
            label: 'Sort by',
            emptyLabel: 'Newest first',
            options: [
              ['popular', 'Most viewed'],
              ['price-asc', 'Price: low to high'],
              ['price-desc', 'Price: high to low'],
            ],
          },
        ]}
        empty={{ icon: Tags, title: 'No listings yet', description: 'Listings from sellers will show up here for approval.' }}
      />

      {current?.step === 'view' ? (
        <Dialog open onOpenChange={close} title={current.listing.title} description={`Sold by ${sellerName(current.listing)} in ${current.listing.location}`} className="max-w-2xl">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {current.listing.images.map((image, index) => (
              <li key={image} className="relative aspect-4/3 overflow-hidden rounded-lg bg-soft">
                <SafeImage src={image} alt={`Photo ${index + 1}`} sizes="220px" />
              </li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap items-center gap-3">
            <span className="price-tag text-lg">{formatPrice(current.listing.price)}</span>
            <StatusBadge status={current.listing.status} />
            <span className="text-sm text-muted">{CONDITION_LABELS[current.listing.condition]}</span>
          </p>
          <p className="mt-4 whitespace-pre-line">{current.listing.description}</p>
          {current.listing.rejectionReason ? <p className="mt-4 text-sm text-danger">Rejected: {current.listing.rejectionReason}</p> : null}
        </Dialog>
      ) : null}
      {current?.step === 'approve' ? (
        <ConfirmDialog
          open
          onOpenChange={close}
          title="Approve this listing?"
          description={`"${current.listing.title}" goes live and every visitor can buy it.`}
          confirmLabel="Approve"
          onConfirm={() =>
            runAction(() => apiSend('PATCH', `/admin/listings/${current.listing._id}/status`, { status: 'approved' }), 'Listing approved', current.reload)
          }
        />
      ) : null}
      {current?.step === 'reject' ? (
        <ConfirmDialog
          open
          onOpenChange={close}
          title="Reject this listing?"
          description="The seller sees your reason and can fix the listing."
          confirmLabel="Reject"
          tone="danger"
          reasonLabel="Reason"
          onConfirm={(reason) =>
            runAction(() => apiSend('PATCH', `/admin/listings/${current.listing._id}/status`, { status: 'rejected', reason }), 'Listing rejected', current.reload)
          }
        />
      ) : null}
      {current?.step === 'remove' ? (
        <ConfirmDialog
          open
          onOpenChange={close}
          title="Remove this listing?"
          description={`"${current.listing.title}" disappears from the marketplace and from the seller's list. The seller gets a notification.`}
          confirmLabel="Remove listing"
          tone="danger"
          onConfirm={() => runAction(() => apiSend('DELETE', `/admin/listings/${current.listing._id}`), 'Listing removed', current.reload)}
        />
      ) : null}
    </>
  );
}
