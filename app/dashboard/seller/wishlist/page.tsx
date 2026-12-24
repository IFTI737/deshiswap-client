import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { WishlistPanel } from '@/components/dashboard/WishlistPanel';

export const metadata: Metadata = { title: 'Wishlist' };

export default function SellerWishlistPage() {
  return (
    <>
      <PageHeader title="Wishlist" description="Listings you saved. We tell you when a price drops." />
      <WishlistPanel />
    </>
  );
}
