'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ErrorState } from '@/components/shared/StateMessage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import type { OrderSummary, UserDetails } from '@/lib/api-types';
import { formatDate, formatPrice } from '@/lib/format';
import { useApi } from '@/lib/use-api';

function Section<T extends { _id: string }>({ title, items, empty, children }: { title: string; items: T[]; empty: string; children: (item: T) => ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="text-lg font-bold">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="mt-1 divide-y text-sm">
          {items.map((item) => (
            <li key={item._id} className="flex items-center justify-between gap-3 py-2">
              {children(item)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const orderRow = (order: OrderSummary) => (
  <>
    <Link href={`/dashboard/admin/orders/${order._id}`} className="min-w-0 truncate font-medium hover:text-primary hover:underline">
      {order.listing.title}
    </Link>
    <span className="flex shrink-0 items-center gap-2 tabular-nums">
      {formatPrice(order.amount)} <StatusBadge status={order.status} />
    </span>
  </>
);

export function UserDetailsDialog({ userId, name, onClose }: { userId: string; name: string; onClose: () => void }) {
  const { data, error, isLoading, reload } = useApi<UserDetails>(`/admin/users/${userId}`);
  const user = data?.user;

  return (
    <Dialog open onOpenChange={onClose} title={name} className="max-w-xl">
      {isLoading ? (
        <Skeleton className="h-64" />
      ) : error || !data || !user ? (
        <ErrorState message={error ?? 'User not found'} onRetry={reload} />
      ) : (
        <>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {[
              ['Email', user.email],
              ['Phone', user.phone || 'Not added'],
              ['Address', user.address || 'Not added'],
              ['Joined', formatDate(user.createdAt)],
              ...(user.role === 'seller'
                ? [
                    ['Business', user.businessName || 'Not added'],
                    ['About', user.businessDescription || 'Not added'],
                  ]
                : []),
            ].map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {user.role === 'seller' ? (
            <>
              <Section title="Latest listings" items={data.listings} empty="No listings yet">
                {(listing) => (
                  <>
                    <span className="min-w-0 truncate font-medium">{listing.title}</span>
                    <span className="flex shrink-0 items-center gap-2 tabular-nums">
                      {formatPrice(listing.price)} <StatusBadge status={listing.status} />
                    </span>
                  </>
                )}
              </Section>
              <Section title="Latest sales" items={data.sales} empty="No sales yet">
                {orderRow}
              </Section>
            </>
          ) : null}
          <Section title="Latest orders as a buyer" items={data.orders} empty="No orders yet">
            {orderRow}
          </Section>
        </>
      )}
    </Dialog>
  );
}
