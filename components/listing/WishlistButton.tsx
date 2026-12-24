'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/lib/wishlist';

export function WishlistButton({ listingId, title, className }: { listingId: string; title: string; className?: string }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listingId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      onClick={() => toggle(listingId)}
      className={cn('grid size-10 place-items-center rounded-full bg-surface text-ink shadow-card transition-colors hover:text-danger', className)}
    >
      <Heart className={cn('size-5', saved && 'fill-danger text-danger')} />
    </button>
  );
}
