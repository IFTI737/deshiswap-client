'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgeCheck,
  ChartNoAxesCombined,
  CreditCard,
  Heart,
  House,
  LayoutGrid,
  Menu,
  MessageSquareText,
  Package,
  PackagePlus,
  ShoppingBag,
  Store,
  Tags,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { UserMenu } from '@/components/shared/UserMenu';
import { ROLE_LABELS, type Role } from '@/lib/roles';
import type { SessionUser } from '@/lib/session';
import { cn } from '@/lib/utils';

type NavItem = [path: string, label: string, icon: LucideIcon];

const SELLING: NavItem[] = [
  ['', 'Overview', ChartNoAxesCombined],
  ['/listings', 'My Listings', Tags],
  ['/listings/create', 'Create Listing', PackagePlus],
  ['/sales', 'My Sales', Store],
];

const NAV: Record<Role, NavItem[]> = {
  user: [
    ['', 'Overview', ChartNoAxesCombined],
    ['/orders', 'My Orders', Package],
    ['/wishlist', 'Wishlist', Heart],
    ['/payments', 'Payments', CreditCard],
    ['/reviews', 'My Reviews', MessageSquareText],
    ['/become-seller', 'Become a Seller', Store],
    ['/profile', 'Profile', UserRound],
  ],
  seller: [
    ...SELLING,
    ['/purchases', 'My Purchases', ShoppingBag],
    ['/wishlist', 'Wishlist', Heart],
    ['/payments', 'Payments', CreditCard],
    ['/reviews', 'My Reviews', MessageSquareText],
    ['/profile', 'Profile', UserRound],
  ],
  admin: [
    ['', 'Overview', ChartNoAxesCombined],
    ['/users', 'Users', Users],
    ['/sellers', 'Sellers', BadgeCheck],
    ['/listings', 'Listings', Tags],
    ['/categories', 'Categories', LayoutGrid],
    ['/orders', 'Orders', Package],
    ['/transactions', 'Transactions', CreditCard],
    ['/reviews', 'Reviews', MessageSquareText],
    ['/profile', 'Profile', UserRound],
  ],
};

const navFor = ({ role, sellerStatus }: SessionUser): NavItem[] =>
  role === 'seller' && sellerStatus !== 'approved'
    ? [['/status', 'Seller Status', BadgeCheck], ...NAV.seller.slice(SELLING.length)]
    : NAV[role];

export function DashboardShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const base = `/dashboard/${user.role}`;
  const items = navFor(user);

  // The longest matching link wins, so "Create Listing" does not also light up "My Listings".
  const active = items
    .map(([path]) => base + path)
    .filter((href) => pathname === href || (href !== base && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <div className="flex min-h-dvh flex-1 lg:pl-64">
      {isOpen ? <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setIsOpen(false)} /> : null}

      <aside
        id="dashboard-menu"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-primary-dark text-white transition-transform lg:visible lg:translate-x-0',
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <Logo onDark />
          <button type="button" aria-label="Close menu" onClick={() => setIsOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-white/10 lg:hidden">
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label={`${ROLE_LABELS[user.role]} dashboard`} className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {items.map(([path, label, Icon]) => {
              const href = base + path;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setIsOpen(false)}
                    aria-current={active === href ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                      active === href ? 'bg-marigold text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <Icon aria-hidden className="size-4.5" /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link href="/" className="m-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10">
          <House aria-hidden className="size-4.5" /> Back to website
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-surface px-4 sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={isOpen}
            aria-controls="dashboard-menu"
            onClick={() => setIsOpen(true)}
            className="grid size-10 place-items-center rounded-lg hover:bg-soft lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <p className="truncate font-heading text-lg font-bold">{ROLE_LABELS[user.role]} dashboard</p>
          <div className="ml-auto flex items-center gap-1.5">
            <NotificationBell />
            <span className="hidden text-right text-sm leading-tight sm:block">
              <span className="block max-w-40 truncate font-semibold">{user.name}</span>
            </span>
            <UserMenu user={user} />
          </div>
        </header>
        <main className="flex-1 px-4 py-7 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
