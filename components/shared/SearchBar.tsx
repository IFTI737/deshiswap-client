'use client';

import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SearchBar({ className, onSearch }: { className?: string; onSearch?: () => void }) {
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('search') ?? '').trim();
    router.push(text ? `/listings?search=${encodeURIComponent(text)}` : '/listings');
    onSearch?.();
  };

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('relative', className)}>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        name="search"
        aria-label="Search listings"
        placeholder="Search phones, sofas, books"
        maxLength={100}
        className="h-10 w-full rounded-lg border bg-background pr-3 pl-9 text-base text-ink placeholder:text-muted/80 sm:text-sm"
      />
    </form>
  );
}
