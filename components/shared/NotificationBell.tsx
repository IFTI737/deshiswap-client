'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Popover } from '@base-ui/react/popover';
import { Bell } from 'lucide-react';
import { apiRequest, apiSend } from '@/lib/api';
import type { Notification } from '@/lib/api-types';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

const REFRESH_MS = 60_000;

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<{ items: Notification[]; unread: number } | null>(null);

  const load = useCallback(() => {
    apiRequest<{ items: Notification[]; unread: number }>('/notifications')
      .then(setData)
      .catch(() => undefined); // Tried again on the next round.
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && data && data.unread > 0) {
      setData({ ...data, unread: 0 });
      apiSend('PATCH', '/notifications').catch(() => undefined);
    }
  };

  const unread = data?.unread ?? 0;

  return (
    <Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative grid size-10 place-items-center rounded-lg hover:bg-soft"
      >
        <Bell className="size-5" />
        {unread > 0 ? (
          <span className="absolute top-1 right-1 grid min-w-4.5 place-items-center rounded-full bg-danger px-1 text-[0.6875rem] leading-4.5 font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className="w-[min(22rem,calc(100vw-2rem))] rounded-card border bg-surface shadow-xl outline-none">
            <Popover.Title className="border-b px-4 py-3 text-lg font-bold">Notifications</Popover.Title>
            {!data || data.items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">{data ? 'Nothing new yet' : 'Loading...'}</p>
            ) : (
              <ul className="max-h-96 divide-y overflow-y-auto">
                {data.items.map((item) => (
                  <li key={item._id}>
                    <Link
                      href={item.link}
                      onClick={() => setIsOpen(false)}
                      className={cn('block px-4 py-3 text-sm hover:bg-soft', !item.isRead && 'bg-marigold/10')}
                    >
                      <span className="font-semibold">{item.title}</span>
                      <span className="mt-0.5 block text-muted">{item.message}</span>
                      <span className="mt-1 block text-xs text-muted">{formatDateTime(item.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
