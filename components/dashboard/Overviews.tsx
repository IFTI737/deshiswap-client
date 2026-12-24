'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Banknote, Heart, Package, Tags, Truck, Users, Store, ClipboardList } from 'lucide-react';
import { ErrorState } from '@/components/shared/StateMessage';
import { Stars } from '@/components/shared/Stars';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { AdminStats, BuyerStats, SellerStats } from '@/lib/api-types';
import { formatPrice, plural } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { ShareBars, type MonthlyChart as MonthlyChartType } from './Charts';
import { DashboardSkeleton, Panel, StatCard } from './Panel';
import { RecentOrders } from './RecentOrders';

// The chart library is big, so it is loaded only on the overview pages.
const MonthlyChart = dynamic(() => import('./Charts').then((module) => module.MonthlyChart), {
  ssr: false,
  loading: () => <Skeleton className="h-64" />,
}) as typeof MonthlyChartType;

const LISTING_LABELS = { approved: 'Active', pending: 'Pending', sold: 'Sold', rejected: 'Rejected' } as const;
const listingRows = (listings: SellerStats['listings']) =>
  (Object.keys(LISTING_LABELS) as (keyof typeof LISTING_LABELS)[]).map((key) => ({ label: LISTING_LABELS[key], value: listings[key] }));
const totalListings = ({ approved, pending, sold, rejected }: SellerStats['listings']) => approved + pending + sold + rejected;

const seeAll = (href: string) => (
  <Link href={href} className="text-sm font-semibold text-primary hover:underline">
    See all
  </Link>
);

export function BuyerOverview() {
  const { data, error, isLoading, reload } = useApi<BuyerStats>('/stats/buyer');
  if (isLoading) return <DashboardSkeleton />;
  if (error || !data) return <ErrorState message={error ?? 'Statistics could not be loaded'} onRetry={reload} />;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Package} label="Orders placed" value={data.totalOrders} />
        <StatCard icon={Banknote} label="Total spent" value={formatPrice(data.totalSpent)} hint="Paid orders, without refunds" />
        <StatCard icon={Heart} label="Wishlist" value={data.wishlistCount} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Spending per month">
          <MonthlyChart data={data.monthly} series={[{ key: 'spent', label: 'Spent' }]} isMoney />
        </Panel>
        <Panel title="Recent orders" action={seeAll('/dashboard/user/orders')}>
          <RecentOrders orders={data.recentOrders} detailsPath="/dashboard/user/orders" emptyText="You have not ordered anything yet." />
        </Panel>
        <Panel title="Recent reviews" action={seeAll('/dashboard/user/reviews')} className="xl:col-span-2">
          {data.recentReviews.length === 0 ? (
            <p className="py-6 text-center text-muted">Your reviews appear here after you rate a delivered order.</p>
          ) : (
            <ul className="divide-y">
              {data.recentReviews.map((review) => (
                <li key={review._id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{review.listingId?.title ?? 'Removed product'}</p>
                    <p className="text-muted">{review.comment}</p>
                  </div>
                  <Stars rating={review.rating} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function SellerOverview() {
  const { data, error, isLoading, reload } = useApi<SellerStats>('/stats/seller');
  if (isLoading) return <DashboardSkeleton />;
  if (error || !data) return <ErrorState message={error ?? 'Statistics could not be loaded'} onRetry={reload} />;
  const { listings } = data;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Tags}
          label="Total listings"
          value={totalListings(listings)}
          hint={`${listings.approved} active, ${listings.pending} pending, ${listings.sold} sold`}
        />
        <StatCard icon={Package} label="Orders received" value={data.totalOrders} />
        <StatCard icon={Banknote} label="Sales revenue" value={formatPrice(data.totalRevenue)} hint="Without refunded orders" />
        <StatCard icon={Truck} label="Waiting to ship" value={data.pendingShipments} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Revenue per month">
          <MonthlyChart data={data.monthly} series={[{ key: 'revenue', label: 'Revenue' }]} isMoney />
        </Panel>
        <Panel title="Orders per month">
          <MonthlyChart data={data.monthly} series={[{ key: 'orders', label: 'Orders' }]} />
        </Panel>
        <Panel title="Listings by status" action={seeAll('/dashboard/seller/listings')}>
          <ShareBars rows={listingRows(listings)} />
        </Panel>
        <Panel title="Recent orders" action={seeAll('/dashboard/seller/sales')}>
          <RecentOrders orders={data.recentOrders} detailsPath="/dashboard/seller/orders" emptyText="No sales yet. New orders will show up here." />
        </Panel>
      </div>
    </div>
  );
}

export function AdminOverview() {
  const { data, error, isLoading, reload } = useApi<AdminStats>('/stats/admin');
  if (isLoading) return <DashboardSkeleton />;
  if (error || !data) return <ErrorState message={error ?? 'Statistics could not be loaded'} onRetry={reload} />;
  const { sellers, listings, applications } = data;

  const waiting = [
    { count: applications.pending, text: 'seller application', href: '/dashboard/admin/sellers' },
    { count: listings.pending, text: 'listing', href: '/dashboard/admin/listings?status=pending' },
  ].filter(({ count }) => count > 0);

  return (
    <div className="space-y-5">
      {waiting.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-card bg-marigold/25 px-5 py-4">
          <ClipboardList aria-hidden className="size-5" />
          <p className="font-semibold">Waiting for your review:</p>
          {waiting.map(({ count, text, href }) => (
            <Link key={href} href={href} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              {plural(count, text)}
            </Link>
          ))}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Users} label="Users" value={data.users} hint={plural(data.buyers, 'buyer')} />
        <StatCard icon={Store} label="Sellers" value={sellers.total} hint={`${sellers.approved} approved, ${sellers.pending} pending`} />
        <StatCard
          icon={Tags}
          label="Listings"
          value={totalListings(listings)}
          hint={`${listings.approved} active, ${listings.pending} pending, ${listings.sold} sold`}
        />
        <StatCard icon={Package} label="Orders" value={data.totalOrders} />
        <StatCard icon={Banknote} label="Revenue" value={formatPrice(data.totalRevenue)} hint="Without refunds" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Revenue per month">
          <MonthlyChart data={data.monthly} series={[{ key: 'revenue', label: 'Revenue' }]} isMoney />
        </Panel>
        <Panel title="Listings and orders per month">
          <MonthlyChart
            data={data.monthly}
            series={[
              { key: 'listings', label: 'New listings' },
              { key: 'orders', label: 'Orders' },
            ]}
          />
        </Panel>
        <Panel title="Seller applications per month">
          <MonthlyChart
            data={data.monthly}
            series={[
              { key: 'applications', label: 'Received' },
              { key: 'approvals', label: 'Approved' },
            ]}
          />
        </Panel>
        <Panel title="Listings by status">
          <ShareBars rows={listingRows(listings)} />
        </Panel>
        <Panel title="Popular categories">
          <ShareBars rows={data.popularCategories.map(({ name, count }) => ({ label: name, value: count }))} />
        </Panel>
        <Panel title="Top sellers">
          {data.topSellers.length === 0 ? (
            <p className="py-6 text-center text-muted">Sellers appear here after their first paid order.</p>
          ) : (
            <ul className="divide-y">
              {data.topSellers.map((seller) => (
                <li key={seller.sellerId} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{seller.name}</span>
                    <span className="block text-sm text-muted">
                      {plural(seller.orders, 'order')}, {plural(seller.listings, 'listing')}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{formatPrice(seller.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
