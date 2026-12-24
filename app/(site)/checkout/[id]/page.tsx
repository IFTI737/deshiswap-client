import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { CheckoutForm } from '@/components/order/CheckoutForm';
import { SafeImage } from '@/components/shared/SafeImage';
import { publicData } from '@/lib/api-server';
import { ApiError } from '@/lib/api-shared';
import type { ListingDetails } from '@/lib/api-types';
import { CONDITION_LABELS, formatPrice } from '@/lib/format';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser('user', 'seller');
  const { id } = await params;
  const { listing, seller } = await publicData<ListingDetails>(`/listings/${encodeURIComponent(id)}`).catch((error: unknown) => {
    if (error instanceof ApiError && error.status < 500) notFound();
    throw error;
  });
  if (listing.sellerId === user.id) redirect(`/listings/${id}`);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold">Checkout</h1>
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-card border bg-surface p-5 shadow-card sm:p-7">
          <h2 className="mb-5 text-2xl font-bold">Where should we send it?</h2>
          <CheckoutForm listingId={listing._id} />
        </section>
        <aside className="order-first rounded-card border bg-surface p-5 shadow-card lg:order-none">
          <h2 className="text-xl font-bold">Your order</h2>
          <div className="mt-4 flex gap-4">
            <span className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-soft">
              <SafeImage src={listing.images[0]} alt="" sizes="96px" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{listing.title}</p>
              <p className="mt-1 text-sm text-muted">{CONDITION_LABELS[listing.condition]}</p>
              <p className="text-sm text-muted">Sold by {seller?.businessName ?? seller?.name ?? 'a DeshiSwap seller'}</p>
            </div>
          </div>
          <p className="mt-5 flex items-center justify-between border-t pt-4 text-lg font-semibold">
            Total <span className="price-tag text-xl">{formatPrice(listing.price)}</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
