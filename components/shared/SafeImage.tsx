'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const HOSTS = ['i.ibb.co', 'images.unsplash.com', 'lh3.googleusercontent.com'];

/** An image that fills its box. Shows a placeholder when the link is broken. */
export function SafeImage({ className, alt, src, ...props }: Omit<ImageProps, 'fill' | 'src'> & { src: string }) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (!src || brokenSrc === src) {
    return (
      <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-soft text-muted">
        <ImageOff aria-hidden className="size-6" />
      </span>
    );
  }

  return (
    <Image
      fill
      src={src}
      alt={alt}
      // next/image only accepts the hosts in next.config.ts; any other link is loaded directly.
      unoptimized={!HOSTS.some((host) => src.startsWith(`https://${host}/`))}
      onError={() => setBrokenSrc(src)}
      className={cn('object-cover', className)}
      {...props}
    />
  );
}
