'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { API_URL } from '@/lib/api-shared';
import { useSession } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/lib/wishlist';

/** Buy Now and Save, depending on who is looking. Also counts one view per browser session. */
export function BuyBox({ listingId, sellerId }: { listingId: string; sellerId: string }) {
  const { data: session } = useSession();
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listingId);

  useEffect(() => {
    const key = `viewed-${listingId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Storage can be blocked; the view is still counted.
    }
    fetch(`${API_URL}/listings/${listingId}/views`, { method: 'POST' }).catch(() => undefined);
  }, [listingId]);

  if (session?.user.id === sellerId) {
    return (
      <Link href={`/dashboard/seller/listings/${listingId}/edit`} className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}>
        Edit your listing
      </Link>
    );
  }
  if (session?.user.role === 'admin') {
    return <p className="rounded-lg bg-soft px-4 py-3 text-sm text-muted">Admin accounts cannot buy products.</p>;
  }

  return (
    <div className="flex gap-2">
      <Link href={`/checkout/${listingId}`} className={buttonVariants({ size: 'lg', className: 'flex-1' })}>
        <ShoppingBag /> Buy Now
      </Link>
      <Button variant="outline" size="lg" aria-pressed={saved} onClick={() => toggle(listingId)}>
        <Heart className={cn('size-5', saved && 'fill-danger text-danger')} /> {saved ? 'Saved' : 'Save'}
      </Button>
    </div>
  );
}
