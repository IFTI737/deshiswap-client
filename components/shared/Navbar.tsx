'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/lib/auth-client';
import type { Role } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { SearchBar } from './SearchBar';
import { UserMenu } from './UserMenu';

const LINKS = [
  ['/', 'Home'],
  ['/listings', 'Browse Listings'],
  ['/categories', 'Categories'],
  ['/about', 'About Us'],
  ['/contact', 'Contact'],
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors hover:text-primary',
                    isActive(href) ? 'text-primary underline decoration-marigold decoration-3 underline-offset-8' : 'text-muted'
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SearchBar className="ml-auto hidden w-full max-w-72 md:block" />

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          {isPending ? (
            <Skeleton className="h-9 w-20 rounded-full" />
          ) : session ? (
            <>
              <NotificationBell />
              <UserMenu user={{ ...session.user, role: session.user.role as Role }} />
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: 'ghost', className: 'hidden sm:inline-flex' })}>
                Login
              </Link>
              <Link href="/register" className={buttonVariants({ className: 'max-[380px]:hidden' })}>
                Register
              </Link>
            </>
          )}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsOpen(!isOpen)}
            className="grid size-10 place-items-center rounded-lg hover:bg-soft xl:hidden"
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen ? (
        <div id="mobile-menu" className="border-t px-4 pt-4 pb-5 sm:px-6 xl:hidden">
          <SearchBar className="mb-3 md:hidden" onSearch={close} />
          <nav aria-label="Mobile">
            <ul>
              {LINKS.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={isActive(href) ? 'page' : undefined}
                    className={cn('block rounded-lg px-3 py-2.5 font-semibold', isActive(href) ? 'bg-soft text-primary' : 'hover:bg-soft')}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {!isPending && !session ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/login" onClick={close} className={buttonVariants({ variant: 'outline' })}>
                Login
              </Link>
              <Link href="/register" onClick={close} className={buttonVariants()}>
                Register
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
