'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { apiRequest, apiSend, errorMessage } from './api';
import type { Listing } from './api-types';
import { useSession } from './auth-client';

interface WishlistValue {
  /** False until the saved ids of the signed-in user are loaded. */
  isReady: boolean;
  isSaved: (listingId: string) => boolean;
  toggle: (listingId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistValue | null>(null);

/** Keeps the ids of saved listings, so every heart on the site shows the same state. */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user.id;
  const [saved, setSaved] = useState<{ userId: string; ids: string[] } | null>(null);
  const ids = useMemo(() => (saved && saved.userId === userId ? saved.ids : []), [saved, userId]);

  useEffect(() => {
    if (!userId) return;
    let isActive = true;
    apiRequest<Listing[]>('/users/me/wishlist')
      .then((listings) => isActive && setSaved({ userId, ids: listings.map((listing) => listing._id) }))
      .catch(() => isActive && setSaved({ userId, ids: [] })); // Hearts stay empty; the page itself still works.
    return () => {
      isActive = false;
    };
  }, [userId]);

  const toggle = useCallback(
    async (listingId: string) => {
      if (!userId) {
        toast.info('Please log in to save listings');
        router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        return;
      }
      const wasSaved = ids.includes(listingId);
      setSaved({ userId, ids: wasSaved ? ids.filter((id) => id !== listingId) : [...ids, listingId] });
      try {
        await apiSend(wasSaved ? 'DELETE' : 'PUT', `/users/me/wishlist/${listingId}`);
        toast.success(wasSaved ? 'Removed from your wishlist' : 'Saved to your wishlist');
      } catch (error) {
        setSaved({ userId, ids });
        toast.error(errorMessage(error));
      }
    },
    [ids, router, userId]
  );

  const isReady = Boolean(userId) && saved?.userId === userId;
  const value = useMemo(() => ({ isReady, isSaved: (id: string) => ids.includes(id), toggle }), [isReady, ids, toggle]);
  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export const useWishlist = (): WishlistValue => {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist must be used inside WishlistProvider');
  return value;
};
