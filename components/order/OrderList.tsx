'use client';

import Link from 'next/link';
import { Package } from 'lucide-react';
import { ProductCell, type Column } from '@/components/dashboard/DataTable';
import { ResourceList, type ListFilter } from '@/components/dashboard/ResourceList';
import { SafeImage } from '@/components/shared/SafeImage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { buttonVariants } from '@/components/ui/button';
import type { Order, OrderStatus } from '@/lib/api-types';
import { formatDate, formatPrice, shortId } from '@/lib/format';
import { OrderActions } from './OrderActions';

const STATUS_OPTIONS: [OrderStatus, string][] = [
  ['pending', 'Pending'],
  ['confirmed', 'Confirmed'],
  ['shipped', 'Shipped'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
  ['refunded', 'Refunded'],
];

const VIEWS = {
  buyer: { endpoint: '/orders?as=buyer', title: 'No orders yet', description: 'Products you buy will show up here.' },
  seller: { endpoint: '/orders?as=seller', title: 'No sales yet', description: 'Paid orders for your products will show up here.' },
  admin: { endpoint: '/admin/orders', title: 'No orders yet', description: 'Orders from buyers will show up here.' },
};

interface OrderListProps {
  view: keyof typeof VIEWS;
  /** For example /dashboard/user/orders. The order id is added to it. */
  detailsPath: string;
}

export function OrderList({ view, detailsPath }: OrderListProps) {
  const { endpoint, title, description } = VIEWS[view];

  const columns = (reload: () => void): Column<Order>[] => [
    {
      header: 'Product',
      cell: (order) => (
        <ProductCell image={<SafeImage src={order.listing.image} alt="" sizes="48px" />} title={order.listing.title}>
          {shortId(order._id)} · {formatDate(order.createdAt)}
        </ProductCell>
      ),
    },
    ...(view === 'buyer' ? [] : [{ header: 'Buyer', cell: (order: Order) => order.buyerId?.name ?? 'Deleted user' }]),
    ...(view === 'seller'
      ? []
      : [{ header: 'Seller', cell: (order: Order) => order.sellerId?.businessName ?? order.sellerId?.name ?? 'Deleted user' }]),
    { header: 'Amount', cell: (order) => <span className="font-semibold tabular-nums">{formatPrice(order.amount)}</span> },
    { header: 'Payment', cell: (order) => <StatusBadge status={order.paymentStatus} /> },
    {
      header: 'Order',
      cell: (order) => (
        <span className="inline-flex flex-wrap justify-end gap-1 lg:justify-start">
          <StatusBadge status={order.status} />
          {order.refundRequest?.status === 'requested' ? <StatusBadge status="requested" /> : null}
        </span>
      ),
    },
    {
      header: 'Action',
      cell: (order) => (
        <span className="inline-flex flex-wrap justify-end gap-2 lg:justify-start">
          <Link href={`${detailsPath}/${order._id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Details
          </Link>
          {view === 'admin' ? null : <OrderActions order={order} side={view} onChanged={reload} size="sm" />}
        </span>
      ),
    },
  ];

  const filters: ListFilter[] = [
    { name: 'status', label: 'Order status', options: STATUS_OPTIONS },
    ...(view === 'admin'
      ? ([
          {
            name: 'paymentStatus',
            label: 'Payment',
            options: [
              ['unpaid', 'Unpaid'],
              ['paid', 'Paid'],
              ['failed', 'Not paid'],
              ['refunded', 'Refunded'],
            ],
          },
          { name: 'refund', label: 'Refunds', options: [['requested', 'Waiting for answer']] },
          { name: 'from', label: 'From' },
          { name: 'to', label: 'To' },
        ] satisfies ListFilter[])
      : []),
  ];

  return (
    <ResourceList<Order>
      endpoint={endpoint}
      itemName="order"
      columns={columns}
      filters={filters}
      searchPlaceholder={view === 'admin' ? 'Full order id, buyer or seller' : undefined}
      empty={{
        icon: Package,
        title,
        description,
        action:
          view === 'buyer' ? (
            <Link href="/listings" className={buttonVariants()}>
              Browse listings
            </Link>
          ) : undefined,
      }}
    />
  );
}
