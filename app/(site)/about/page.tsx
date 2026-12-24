import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/shared/PageIntro';
import { SafeImage } from '@/components/shared/SafeImage';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'About Us' };

const PROBLEMS = [
  ['Who is the seller?', 'We check the NID and business details of every seller before the first listing goes live.'],
  ['Is the product real?', 'An admin reads each listing and looks at the photos. Listings that break the rules are rejected with a reason.'],
  ['Is my money safe?', 'You pay by card through Stripe. The seller gets the order only after our server confirms the payment.'],
  ['What if something goes wrong?', 'Ask for a refund from your order page. An admin decides, and the money goes back to the same card.'],
];

export default function AboutPage() {
  return (
    <>
      <PageIntro title="About DeshiSwap" description="We help good things find a second home, anywhere in Bangladesh." />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Second-hand, without the guesswork</h2>
            <p className="mt-4 text-lg text-muted">
              Most used goods in Bangladesh are sold in social media groups. It is hard to search, hard to know who you are dealing
              with, and payments are risky.
            </p>
            <p className="mt-4 text-lg text-muted">
              DeshiSwap puts everything in one place: checked sellers, approved listings, clear prices, online payment and honest
              reviews from people who received their order.
            </p>
          </div>
          <div className="relative aspect-4/3 overflow-hidden rounded-card">
            <SafeImage
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=75"
              alt="A shop with clothes, books and furniture on wooden shelves"
              sizes="(min-width: 1024px) 600px, 100vw"
            />
          </div>
        </div>

        <h2 className="mt-16 text-3xl font-bold">Questions people ask before buying used</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {PROBLEMS.map(([question, answer]) => (
            <div key={question} className="border-t-2 border-primary pt-4">
              <dt className="font-heading text-xl font-bold">{question}</dt>
              <dd className="mt-1.5 text-muted">{answer}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/listings" className={buttonVariants({ size: 'lg' })}>
            Browse listings
          </Link>
          <Link href="/become-a-seller" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Become a seller
          </Link>
        </div>
      </div>
    </>
  );
}
