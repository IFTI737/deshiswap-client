import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5`} className={cn('inline-flex gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden
          className={cn('size-4', star <= Math.round(rating) ? 'fill-marigold text-marigold' : 'fill-ink/10 text-ink/10')}
        />
      ))}
    </span>
  );
}
