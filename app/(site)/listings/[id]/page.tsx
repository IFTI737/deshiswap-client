import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Eye, MapPin, ShieldCheck } from 'lucide-react';
import { BuyBox } from '@/components/listing/BuyBox';
import { Gallery } from '@/components/listing/Gallery';
import { ListingGrid } from '@/components/listing/ListingCard';
import { Avatar } from '@/components/shared/Avatar';
import { Stars } from '@/components/shared/Stars';
import { Badge } from '@/components/shared/StatusBadge';
import { publicData } from '@/lib/api-server';
import { ApiError } from '@/lib/api-shared';
import type { ListingDetails } from '@/lib/api-types';
import { CONDITION_LABELS, formatDate, formatPrice, plural } from '@/lib/format';

type Props = { params: Promise<{ id: string }> };

/** Shared by the page and its metadata, so the API is called once. */
const getListing = cache(async (id: string): Promise<ListingDetails> => {
  try {
    return await publicData<ListingDetails>(`/listings/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { listing } = await getListing((await params).id);
  return { title: listing.title, description: listing.description.slice(0, 155), openGraph: { images: [listing.images[0]] } };
}

export default async function ListingPage({ params }: Props) {
  const { listing, seller, sellerReviews, related } = await getListing((await params).id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
        <Link href="/listings" className="hover:text-primary">
          Listings
        </Link>
        {listing.categoryId ? (
          <>
            {' / '}
            <Link href={`/listings?category=${listing.categoryId.slug}`} className="hover:text-primary">
              {listing.categoryId.name}
            </Link>
          </>
        ) : null}
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0">
          <Gallery images={listing.images} title={listing.title} />
          <section className="mt-8">
            <h2 className="text-2xl font-bold">Description</h2>
            <p className="mt-3 leading-relaxed break-words whitespace-pre-line">{listing.description}</p>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-22">
          <div className="rounded-card border bg-surface p-6 shadow-card">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-ink text-white">{CONDITION_LABELS[listing.condition]}</Badge>
              {listing.isFeatured ? <Badge tone="amber">Featured</Badge> : null}
            </div>
            <h1 className="mt-3 text-3xl leading-tight font-bold break-words">{listing.title}</h1>
            <p className="price-tag mt-4 text-3xl">{formatPrice(listing.price)}</p>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2">
                <MapPin aria-hidden className="size-4" /> {listing.location}
              </li>
              <li className="flex items-center gap-2">
                <CalendarDays aria-hidden className="size-4" /> Posted on {formatDate(listing.createdAt)}
              </li>
              <li className="flex items-center gap-2">
                <Eye aria-hidden className="size-4" /> {plural(listing.views, 'view')}
              </li>
            </ul>
            <div className="mt-6">
              <BuyBox listingId={listing._id} sellerId={listing.sellerId} />
            </div>
            <p className="mt-4 flex gap-2 text-sm text-muted">
              <ShieldCheck aria-hidden className="size-4 shrink-0 text-primary" />
              The seller gets the order only after your payment is confirmed. You can ask for a refund if something goes wrong.
            </p>
          </div>

          {seller ? (
            <div className="rounded-card border bg-surface p-6 shadow-card">
              <h2 className="text-lg font-bold">Seller</h2>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={seller.businessName ?? seller.name} image={seller.image} className="size-12 text-lg" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{seller.businessName ?? seller.name}</p>
                  <p className="text-sm text-muted">Member since {formatDate(seller.createdAt)}</p>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm">
                {seller.reviewCount > 0 ? (
                  <>
                    <Stars rating={seller.rating} />
                    <span className="font-semibold">{seller.rating}</span>
                    <span className="text-muted">({plural(seller.reviewCount, 'review')})</span>
                  </>
                ) : (
                  <span className="text-muted">No reviews yet</span>
                )}
              </p>
              {seller.businessDescription ? <p className="mt-3 text-sm text-muted">{seller.businessDescription}</p> : null}
            </div>
          ) : null}
        </aside>
      </div>

      {sellerReviews.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Reviews of this seller</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {sellerReviews.map((review) => (
              <li key={review._id} className="rounded-card border bg-surface p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{review.reviewerId?.name ?? 'DeshiSwap buyer'}</span>
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-2">{review.comment}</p>
                <p className="mt-2 text-sm text-muted">{formatDate(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-bold">More in {listing.categoryId?.name ?? 'this category'}</h2>
          <ListingGrid listings={related} />
        </section>
      ) : null}
    </div>
  );
}
