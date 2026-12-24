import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';
import { buttonVariants } from '@/components/ui/button';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=75`;

const TAGGED = [
  { slug: 'furniture', label: 'Furniture', image: photo('1555041469-a586c61ea9bc'), alt: 'A green sofa', place: 'top-0 left-0 w-[62%] -rotate-3' },
  { slug: 'vehicles', label: 'Vehicles', image: photo('1485965120184-e220f721d03e'), alt: 'A city bicycle', place: 'top-[24%] right-0 w-[52%] rotate-2' },
  { slug: 'electronics', label: 'Electronics', image: photo('1505740420928-5e560c06d30e'), alt: 'Black headphones', place: 'bottom-0 left-[10%] w-[50%] rotate-1' },
];

export function Hero() {
  return (
    <section className="overflow-hidden bg-primary-dark text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <h1 className="max-w-xl text-[2.75rem] leading-[1.02] font-bold sm:text-6xl lg:text-7xl">
            Someone nearby wants what you no longer use.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-white/80">
            DeshiSwap is a marketplace for pre-owned goods in Bangladesh. We check sellers, approve every listing, and take payment
            online, so buying second-hand feels safe.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/become-a-seller" className={buttonVariants({ variant: 'accent', size: 'lg' })}>
              Start Selling
            </Link>
            <Link
              href="/listings"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'border-white/35 bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white',
              })}
            >
              Explore Listings <ArrowRight />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[1/0.92] w-full max-w-lg">
          {TAGGED.map(({ slug, label, image, alt, place }, index) => (
            <Link
              key={slug}
              href={`/listings?category=${slug}`}
              className={`absolute block rounded-card bg-white p-2 pb-12 shadow-2xl transition-transform hover:z-10 hover:rotate-0 ${place}`}
            >
              <span className="relative block aspect-4/3 overflow-hidden rounded-lg bg-soft">
                <SafeImage src={image} alt={alt} sizes="(min-width: 1024px) 320px, 60vw" priority={index === 0} />
              </span>
              <span className="price-tag absolute bottom-2.5 left-2.5 text-base">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
