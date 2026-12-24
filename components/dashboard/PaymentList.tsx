'use client';

import Link from 'next/link';
import { Banknote, CircleCheck, CreditCard } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { Payment } from '@/lib/api-types';
import { formatDateTime, formatPrice, shortId } from '@/lib/format';
import type { Column } from './DataTable';
import { StatCard } from './Panel';
import { ResourceList } from './ResourceList';

const ENDPOINTS = { buyer: '/payments/me', seller: '/payments/me?as=seller', admin: '/admin/payments' };

const STATUS_OPTIONS = [
  ['paid', 'Paid'],
  ['refunded', 'Refunded'],
  ['pending', 'Pending'],
  ['failed', 'Not paid'],
] as const;

export function PaymentList({ view, ordersPath }: { view: keyof typeof ENDPOINTS; ordersPath: string }) {
  const columns = (): Column<Payment>[] => [
    { header: 'Transaction', cell: (payment) => <span className="font-semibold">{payment.transactionId}</span> },
    {
      header: 'Order',
      cell: (payment) =>
        payment.orderId ? (
          <Link href={`${ordersPath}/${payment.orderId._id}`} className="hover:text-primary hover:underline">
            <span className="line-clamp-1">{payment.orderId.listing.title}</span>
            <span className="text-muted">{shortId(payment.orderId._id)}</span>
          </Link>
        ) : (
          'Removed order'
        ),
    },
    ...(view === 'buyer' ? [] : [{ header: 'Buyer', cell: (payment: Payment) => payment.buyerId?.name ?? 'Deleted user' }]),
    ...(view === 'seller'
      ? []
      : [{ header: 'Seller', cell: (payment: Payment) => payment.sellerId?.businessName ?? payment.sellerId?.name ?? 'Deleted user' }]),
    { header: 'Amount', cell: (payment) => <span className="font-semibold tabular-nums">{formatPrice(payment.amount)}</span> },
    { header: 'Method', cell: () => 'Card (Stripe)' },
    {
      header: 'Status',
      cell: (payment) => (
        <>
          <StatusBadge status={payment.status} />
          {payment.needsRefund ? <span className="mt-1 block text-danger">Refund waiting</span> : null}
        </>
      ),
    },
    { header: 'Date', cell: (payment) => <span className="whitespace-nowrap">{formatDateTime(payment.createdAt)}</span> },
  ];

  return (
    <ResourceList<Payment>
      endpoint={ENDPOINTS[view]}
      itemName="payment"
      columns={columns}
      searchPlaceholder="Transaction ID"
      filters={[{ name: 'status', label: 'Status', options: view === 'seller' ? STATUS_OPTIONS.slice(0, 2) : STATUS_OPTIONS }]}
      empty={{ icon: CreditCard, title: 'No payments yet', description: 'Card payments will be listed here.' }}
      summary={
        view === 'admin'
          ? ({ summary }) => (
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCard icon={Banknote} label="Platform revenue" value={formatPrice(summary?.revenue ?? 0)} hint="All paid orders, without refunds" />
                <StatCard icon={CircleCheck} label="Successful payments" value={summary?.paidCount ?? 0} />
              </div>
            )
          : undefined
      }
    />
  );
}
