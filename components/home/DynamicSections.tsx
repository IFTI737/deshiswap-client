import Link from 'next/link';
import { LayoutGrid, PackageOpen } from 'lucide-react';
import { CategoryGrid } from '@/components/listing/CategoryCard';
import { ListingGrid } from '@/components/listing/ListingCard';
import { Avatar } from '@/components/shared/Avatar';
import { Stars } from '@/components/shared/Stars';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { buttonVariants } from '@/components/ui/button';
import { publicData, publicPage } from '@/lib/api-server';
import type { Category, Listing, PublicReview } from '@/lib/api-types';
import { SectionHeading } from './SectionHeading';

const LOAD_ERROR = 'We could not load this part of the page. Please refresh in a moment.';

export async function FeaturedListings() {
  const result = await publicPage<Listing>('/listings?featured=true&limit=8').catch(() => null);
  if (!result) return <ErrorState message={LOAD_ERROR} />;
  if (result.data.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="No featured listings yet"
        description="Our team picks good listings for this spot. You can still browse everything on sale."
        action={
          <Link href="/listings" className={buttonVariants()}>
            Browse listings
          </Link>
        }
      />
    );
  }
  return <ListingGrid listings={result.data} />;
}

export async function PopularCategories() {
  const categories = await publicData<Category[]>('/categories').catch(() => null);
  if (!categories) return <ErrorState message={LOAD_ERROR} />;
  if (categories.length === 0) {
    return <EmptyState icon={LayoutGrid} title="No categories yet" description="Categories will appear here soon." />;
  }
  return <CategoryGrid categories={categories.slice(0, 6)} />;
}

/** Real reviews left after delivered orders. The whole section stays hidden until there are some. */
export async function Testimonials() {
  const reviews = await publicData<PublicReview[]>('/reviews/testimonials').catch(() => []);
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading title="What buyers say" description="Written after the product was delivered." />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li key={review._id} className="flex flex-col rounded-card border bg-surface p-5 shadow-card">
            <Stars rating={review.rating} />
            <p className="mt-3 flex-1">{review.comment}</p>
            <p className="mt-4 flex items-center gap-2.5 font-semibold">
              <Avatar name={review.reviewerId?.name ?? 'Buyer'} image={review.reviewerId?.image} />
              {review.reviewerId?.name ?? 'DeshiSwap buyer'}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
