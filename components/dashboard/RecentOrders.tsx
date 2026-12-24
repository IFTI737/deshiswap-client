import Link from 'next/link';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { OrderSummary } from '@/lib/api-types';
import { formatDate, formatPrice } from '@/lib/format';

export function RecentOrders({ orders, detailsPath, emptyText }: { orders: OrderSummary[]; detailsPath: string; emptyText: string }) {
  if (orders.length === 0) return <p className="py-6 text-center text-muted">{emptyText}</p>;

  return (
    <ul className="divide-y">
      {orders.map((order) => (
        <li key={order._id}>
          <Link href={`${detailsPath}/${order._id}`} className="flex items-center justify-between gap-4 py-3 hover:text-primary">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{order.listing.title}</span>
              <span className="block text-sm text-muted">{formatDate(order.createdAt)}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-semibold tabular-nums">{formatPrice(order.amount)}</span>
              <StatusBadge status={order.status} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
