'use client';

import { useState } from 'react';
import { SafeImage } from '@/components/shared/SafeImage';
import { cn } from '@/lib/utils';

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-card border bg-soft">
        <SafeImage src={images[index]} alt={`${title}, photo ${index + 1}`} sizes="(min-width: 1024px) 720px, 100vw" priority className="object-contain" />
      </div>
      {images.length > 1 ? (
        <ul className="mt-3 flex gap-3 overflow-x-auto p-1">
          {images.map((image, position) => (
            <li key={image + position}>
              <button
                type="button"
                aria-label={`Show photo ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  'relative block h-18 w-24 overflow-hidden rounded-lg border-2',
                  position === index ? 'border-primary' : 'border-transparent opacity-75 hover:opacity-100'
                )}
              >
                <SafeImage src={image} alt="" sizes="96px" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
