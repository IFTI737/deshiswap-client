import type { Metadata } from 'next';
import Link from 'next/link';
import { PaymentResult } from '@/components/order/PaymentResult';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Payment' };

export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      {order && /^[0-9a-f]{24}$/i.test(order) ? (
        <PaymentResult orderId={order} />
      ) : (
        <>
          <h1 className="text-4xl font-bold">Thank you</h1>
          <p className="mt-3 text-lg text-muted">Your payment is being confirmed. Your orders page shows the latest status.</p>
          <Link href="/dashboard" className={buttonVariants({ size: 'lg', className: 'mt-8' })}>
            Go to your dashboard
          </Link>
        </>
      )}
    </div>
  );
}
