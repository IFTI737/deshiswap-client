import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const TONES = {
  green: 'bg-[#dcf3e6] text-[#0b5a3c]',
  amber: 'bg-[#fdf0cd] text-[#7a5200]',
  blue: 'bg-[#e0ecfb] text-[#1d4d8f]',
  red: 'bg-danger-soft text-danger',
  grey: 'bg-ink/8 text-muted',
} as const;

type Tone = keyof typeof TONES;

/** One look for every status on the site: listings, orders, payments and accounts. */
const STATUSES: Record<string, [label: string, tone: Tone]> = {
  pending: ['Pending', 'amber'],
  approved: ['Active', 'green'],
  rejected: ['Rejected', 'red'],
  sold: ['Sold', 'blue'],
  confirmed: ['Confirmed', 'blue'],
  shipped: ['Shipped', 'amber'],
  delivered: ['Delivered', 'green'],
  cancelled: ['Cancelled', 'grey'],
  refunded: ['Refunded', 'grey'],
  unpaid: ['Unpaid', 'amber'],
  paid: ['Paid', 'green'],
  failed: ['Not paid', 'red'],
  requested: ['Refund requested', 'red'],
  suspended: ['Suspended', 'red'],
  banned: ['Banned', 'red'],
};

export function Badge({ tone = 'grey', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap', TONES[tone], className)}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const [text, tone] = STATUSES[status] ?? [status, 'grey'];
  return <Badge tone={tone}>{label ?? text}</Badge>;
}
