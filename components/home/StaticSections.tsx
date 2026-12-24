import Link from 'next/link';
import { BadgeCheck, Bot, CreditCard, MessageSquareText, PackageCheck, ScanSearch, Tag, UserPlus, type LucideIcon } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import { Badge } from '@/components/shared/StatusBadge';
import { buttonVariants } from '@/components/ui/button';
import { SectionHeading } from './SectionHeading';

const STEPS: [icon: LucideIcon, title: string, text: string][] = [
  [UserPlus, 'Create your account', 'Join as a buyer, or as a seller if you have things to sell.'],
  [Tag, 'List or browse', 'Post your product with photos, or search what others are selling.'],
  [CreditCard, 'Pay securely', 'Pay online by card. We confirm the payment before the seller ships.'],
  [PackageCheck, 'Receive and review', 'Mark the order as delivered and leave a review for the seller.'],
];

export function HowItWorks() {
  return (
    <section className="border-y bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading title="How DeshiSwap works" />
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([Icon, title, text], index) => (
            <li key={title}>
              <Reveal delay={index * 0.06}>
                <span className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-lg bg-primary text-white">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <span className="font-heading text-3xl font-bold text-primary/35">{index + 1}</span>
                </span>
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-muted">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const REASONS: [icon: LucideIcon, title: string, text: string, soon?: boolean][] = [
  [BadgeCheck, 'Verified Sellers', 'An admin checks every seller application and NID before the first listing.'],
  [ScanSearch, 'Moderated Listings', 'Each product is reviewed before buyers can see it.'],
  [CreditCard, 'Secure Payments', 'Card payments go through Stripe and are confirmed on our server.'],
  [MessageSquareText, 'Community Reviews', 'Only buyers who received their order can rate a seller.'],
  [Bot, 'AI Shopping Assistant', 'Describe what you need and get matching listings from the marketplace.', true],
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h2 className="text-3xl font-bold sm:text-4xl">Why choose DeshiSwap?</h2>
        <p className="mt-3 max-w-md text-muted">
          Buying from strangers in social media groups is a gamble. Here, people and products are checked before money moves.
        </p>
      </div>
      <ul className="divide-y rounded-card border bg-surface shadow-card">
        {REASONS.map(([Icon, title, text, soon]) => (
          <li key={title} className="flex gap-4 p-5">
            <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" />
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold">
                {title} {soon ? <Badge tone="amber">Coming soon</Badge> : null}
              </h3>
              <p className="text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SellCallToAction() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-marigold p-8 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Got something you stopped using?</h2>
            <p className="mt-2 max-w-xl text-ink/80">Take a few photos, set a fair price, and let it go to someone who needs it.</p>
          </div>
          <Link href="/become-a-seller" className={buttonVariants({ size: 'lg' })}>
            Start selling
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
