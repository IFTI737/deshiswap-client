import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div role="status" className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.35fr_1fr]">
      <span className="sr-only">Loading listing</span>
      <Skeleton className="aspect-4/3 rounded-card" />
      <Skeleton className="h-96 rounded-card" />
    </div>
  );
}
