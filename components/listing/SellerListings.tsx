'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackagePlus, Pencil, Tags, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ProductCell, type Column } from '@/components/dashboard/DataTable';
import { ResourceList } from '@/components/dashboard/ResourceList';
import { SafeImage } from '@/components/shared/SafeImage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { apiSend, errorMessage } from '@/lib/api';
import type { ManagedListing } from '@/lib/api-types';
import { formatDate, formatPrice } from '@/lib/format';

export const LISTING_STATUS_OPTIONS = [
  ['approved', 'Active'],
  ['pending', 'Pending'],
  ['sold', 'Sold'],
  ['rejected', 'Rejected'],
] as const;

export function SellerListings() {
  const [target, setTarget] = useState<{ listing: ManagedListing; reload: () => void } | null>(null);

  const remove = async () => {
    if (!target) return false;
    try {
      await apiSend('DELETE', `/seller/listings/${target.listing._id}`);
      toast.success('Listing deleted');
      target.reload();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const columns = (reload: () => void): Column<ManagedListing>[] => [
    {
      header: 'Product',
      cell: (listing) => (
        <ProductCell image={<SafeImage src={listing.images[0]} alt="" sizes="48px" />} title={listing.title}>
          {listing.categoryId?.name}
        </ProductCell>
      ),
    },
    { header: 'Price', cell: (listing) => <span className="font-semibold tabular-nums">{formatPrice(listing.price)}</span> },
    {
      header: 'Status',
      cell: (listing) => (
        <>
          <StatusBadge status={listing.status} />
          {listing.status === 'rejected' && listing.rejectionReason ? (
            <span className="mt-1 block max-w-52 text-sm text-danger">{listing.rejectionReason}</span>
          ) : null}
        </>
      ),
    },
    { header: 'Views', cell: (listing) => <span className="tabular-nums">{listing.views}</span> },
    { header: 'Created', cell: (listing) => <span className="whitespace-nowrap">{formatDate(listing.createdAt)}</span> },
    {
      header: 'Action',
      cell: (listing) => (
        <span className="inline-flex gap-2">
          {listing.status === 'sold' ? null : (
            <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Pencil /> Edit
            </Link>
          )}
          <Button variant="danger-outline" size="sm" onClick={() => setTarget({ listing, reload })}>
            <Trash2 /> Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <>
      <ResourceList<ManagedListing>
        endpoint="/seller/listings"
        itemName="listing"
        columns={columns}
        searchPlaceholder="Listing title"
        filters={[{ name: 'status', label: 'Status', options: LISTING_STATUS_OPTIONS }]}
        empty={{
          icon: Tags,
          title: 'No listings yet',
          description: 'Post your first product. An admin checks it before it goes live.',
          action: (
            <Link href="/dashboard/seller/listings/create" className={buttonVariants()}>
              <PackagePlus /> Create listing
            </Link>
          ),
        }}
      />
      {target ? (
        <ConfirmDialog
          open
          onOpenChange={() => setTarget(null)}
          title="Delete this listing?"
          description={`"${target.listing.title}" will disappear from your list and from the marketplace. Old orders keep their details.`}
          confirmLabel="Delete listing"
          tone="danger"
          onConfirm={remove}
        />
      ) : null}
    </>
  );
}
