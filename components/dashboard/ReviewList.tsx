'use client';

import { useState } from 'react';
import { MessageSquareText, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { SafeImage } from '@/components/shared/SafeImage';
import { Stars } from '@/components/shared/Stars';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { apiSend, errorMessage } from '@/lib/api';
import type { Review } from '@/lib/api-types';
import { formatDate } from '@/lib/format';
import { ProductCell, type Column } from './DataTable';
import { ResourceList } from './ResourceList';

const RATINGS = [5, 4, 3, 2, 1].map((value) => [String(value), `${value} star${value === 1 ? '' : 's'}`] as const);

export function ReviewList({ view }: { view: 'mine' | 'admin' }) {
  const [target, setTarget] = useState<{ review: Review; reload: () => void } | null>(null);

  const remove = async () => {
    if (!target) return false;
    try {
      await apiSend('DELETE', `/admin/reviews/${target.review._id}`);
      toast.success('Review removed');
      target.reload();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const columns = (reload: () => void): Column<Review>[] => [
    {
      header: 'Product',
      cell: (review) => (
        <ProductCell image={<SafeImage src={review.listingId?.images[0] ?? ''} alt="" sizes="48px" />} title={review.listingId?.title ?? 'Removed product'} />
      ),
    },
    { header: 'Seller', cell: (review) => review.sellerId?.businessName ?? review.sellerId?.name ?? 'Deleted user' },
    ...(view === 'admin' ? [{ header: 'Buyer', cell: (review: Review) => review.reviewerId?.name ?? 'Deleted user' }] : []),
    { header: 'Rating', cell: (review) => <Stars rating={review.rating} /> },
    { header: 'Comment', cell: (review) => <span className="block max-w-sm">{review.comment}</span> },
    { header: 'Date', cell: (review) => <span className="whitespace-nowrap">{formatDate(review.createdAt)}</span> },
    ...(view === 'admin'
      ? [
          {
            header: 'Action',
            cell: (review: Review) => (
              <Button variant="danger-outline" size="sm" onClick={() => setTarget({ review, reload })}>
                <Trash2 /> Remove
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <ResourceList<Review>
        endpoint={view === 'admin' ? '/admin/reviews' : '/reviews/me'}
        itemName="review"
        columns={columns}
        searchPlaceholder="Words in the comment"
        filters={[{ name: 'rating', label: 'Rating', options: RATINGS }]}
        empty={{
          icon: MessageSquareText,
          title: 'No reviews yet',
          description: view === 'admin' ? 'Reviews from buyers will show up here.' : 'You can review a seller after your order is delivered.',
        }}
      />
      {target ? (
        <ConfirmDialog
          open
          onOpenChange={() => setTarget(null)}
          title="Remove this review?"
          description="Buyers will no longer see it, and it stops counting in the seller's rating. Use this for abusive or false reviews."
          confirmLabel="Remove review"
          tone="danger"
          onConfirm={remove}
        />
      ) : null}
    </>
  );
}
