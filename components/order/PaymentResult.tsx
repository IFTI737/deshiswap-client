'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CircleCheck, Clock } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { apiRequest } from '@/lib/api';
import type { OrderDetails } from '@/lib/api-types';
import { formatPrice } from '@/lib/format';

const MAX_TRIES = 10;

/** Reads the order from our API. This page can never mark anything as paid. */
export function PaymentResult({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [tries, setTries] = useState(0);
  const isPaid = order?.paymentStatus === 'paid';
  const isDone = isPaid || order?.paymentStatus === 'refunded';

  useEffect(() => {
    if (isDone || tries >= MAX_TRIES) return;
    let isActive = true;
    const timer = setTimeout(
      () => {
        apiRequest<OrderDetails>(`/orders/${orderId}`)
          .then((result) => isActive && setOrder(result))
          .catch(() => undefined)
          .finally(() => isActive && setTries((value) => value + 1));
      },
      tries === 0 ? 0 : 2500
    );
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [orderId, tries, isDone]);

  const isWaiting = !isDone && tries < MAX_TRIES;
  const [title, text] = isPaid
    ? ['Payment successful', `We received ${formatPrice(order.amount)} for "${order.listing.title}". The seller will ship it soon.`]
    : order?.paymentStatus === 'refunded'
      ? ['Your money was sent back', 'This product was no longer available, so we refunded the full amount to your card.']
      : isWaiting
        ? ['Checking your payment', 'This takes a few seconds. Please keep this page open.']
        : ['We are still waiting for Stripe', 'If you paid, your order will update by itself. You will not be charged twice.'];

  return (
    <div role="status">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-soft text-primary">
        {isWaiting ? <Spinner className="size-8" /> : isPaid ? <CircleCheck className="size-8" /> : <Clock className="size-8" />}
      </span>
      <h1 className="mt-6 text-4xl font-bold">{title}</h1>
      <p className="mt-3 text-lg text-muted">{text}</p>
      {!isWaiting ? (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/orders/${orderId}`} className={buttonVariants({ size: 'lg' })}>
            View your order
          </Link>
          <Link href="/listings" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Keep browsing
          </Link>
        </div>
      ) : null}
    </div>
  );
}
