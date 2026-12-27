import { Suspense } from 'react';
import { AskAssistant } from '@/components/assistant/AskAssistant';
import { FeaturedListings, PopularCategories, Testimonials } from '@/components/home/DynamicSections';
import { Hero } from '@/components/home/Hero';
import { SectionHeading } from '@/components/home/SectionHeading';
import { HowItWorks, SellCallToAction, WhyChooseUs } from '@/components/home/StaticSections';
import { ListingGridSkeleton } from '@/components/listing/ListingCard';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading
          title="Featured listings"
          description="Good finds, picked by our team."
          link={{ href: '/listings', label: 'See all listings' }}
        />
        <Suspense fallback={<ListingGridSkeleton />}>
          <FeaturedListings />
        </Suspense>
      </section>

      <AskAssistant />

      <HowItWorks />

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <SectionHeading title="Popular categories" link={{ href: '/categories', label: 'All categories' }} />
        <Suspense
          fallback={
            <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only">Loading categories</span>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-30 rounded-card" />
              ))}
            </div>
          }
        >
          <PopularCategories />
        </Suspense>
      </section>

      <WhyChooseUs />

      <Suspense>
        <Testimonials />
      </Suspense>

      <SellCallToAction />
    </>
  );
}
