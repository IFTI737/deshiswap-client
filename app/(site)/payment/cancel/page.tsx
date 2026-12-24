import type { Metadata } from 'next';
import Link from 'next/link';
import { CircleX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Payment cancelled' };

export default async function PaymentCancelPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const orderHref = order && /^[0-9a-f]{24}$/i.test(order) ? `/orders/${order}` : '/dashboard';

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-danger-soft text-danger">
        <CircleX aria-hidden className="size-8" />
      </span>
      <h1 className="mt-6 text-4xl font-bold">Payment not completed</h1>
      <p className="mt-3 text-lg text-muted">No money was taken. The product stays reserved for you for about 30 minutes, so you can try again.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={orderHref} className={buttonVariants({ size: 'lg' })}>
          Go to your order
        </Link>
        <Link href="/listings" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Browse listings
        </Link>
      </div>
    </div>
  );
}
