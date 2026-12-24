import { cn } from '@/lib/utils';
import { SafeImage } from './SafeImage';

export function Avatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  return (
    <span
      className={cn(
        'relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-heading text-sm font-bold text-white uppercase',
        className
      )}
    >
      {image ? <SafeImage src={image} alt="" sizes="96px" /> : name.trim().charAt(0) || '?'}
    </span>
  );
}
