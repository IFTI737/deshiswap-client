import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" className={cn('inline-flex shrink-0 items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" aria-hidden className="size-9">
        <rect width="32" height="32" rx="8" className={onDark ? 'fill-white/12' : 'fill-primary'} />
        <path d="M6 12.5 11.5 7H26v11H11.5z" className="fill-marigold" />
        <circle cx="12" cy="12.5" r="1.7" className={onDark ? 'fill-primary-dark' : 'fill-primary'} />
        <path
          d="M26 19.5 20.5 25H6v-5.5"
          fill="none"
          stroke="white"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-heading text-[1.375rem] leading-none font-bold tracking-tight">DeshiSwap</span>
    </Link>
  );
}
