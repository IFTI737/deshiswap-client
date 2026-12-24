'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu } from '@base-ui/react/menu';
import { ChevronDown, LayoutDashboard, LogOut, Package, Store, UserRound, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { forgetToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { dashboardPath, ROLE_LABELS, type Role } from '@/lib/roles';
import { Avatar } from './Avatar';

export const useSignOut = () => {
  const router = useRouter();

  return async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error('Could not log out. Please try again.');
      return;
    }
    forgetToken();
    toast.success('You are logged out');
    router.push('/');
    router.refresh();
  };
};

const itemClass =
  'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium outline-none data-highlighted:bg-soft data-highlighted:text-primary [&_svg]:size-4';

interface UserMenuProps {
  user: { name: string; email: string; image?: string | null; role: Role };
}

export function UserMenu({ user }: UserMenuProps) {
  const signOut = useSignOut();
  const base = dashboardPath(user.role);

  const links: [href: string, label: string, icon: LucideIcon][] = [
    [base, 'Dashboard', LayoutDashboard],
    ...(user.role === 'seller' ? ([[`${base}/listings`, 'My Listings', Store]] as [string, string, LucideIcon][]) : []),
    ...(user.role === 'admin'
      ? []
      : ([[user.role === 'seller' ? `${base}/purchases` : `${base}/orders`, 'My Orders', Package]] as [string, string, LucideIcon][])),
    [`${base}/profile`, 'Profile Settings', UserRound],
  ];

  return (
    <Menu.Root>
      <Menu.Trigger aria-label="Open account menu" className="flex items-center gap-1 rounded-full p-0.5 hover:bg-soft">
        <Avatar name={user.name} image={user.image} />
        <ChevronDown aria-hidden className="size-4 text-muted" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup className="w-60 rounded-card border bg-surface p-1.5 shadow-xl outline-none">
            <div className="px-2.5 py-2">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted">{ROLE_LABELS[user.role]}</p>
            </div>
            <Menu.Separator className="my-1 h-px bg-line" />
            {links.map(([href, label, Icon]) => (
              <Menu.Item key={href} render={<Link href={href} />} className={itemClass}>
                <Icon aria-hidden /> {label}
              </Menu.Item>
            ))}
            <Menu.Separator className="my-1 h-px bg-line" />
            <Menu.Item onClick={signOut} className={`${itemClass} text-danger data-highlighted:text-danger`}>
              <LogOut aria-hidden /> Logout
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
