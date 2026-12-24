import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  description?: string;
  link?: { href: string; label: string };
}

export function SectionHeading({ title, description, link }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {description ? <p className="mt-2 max-w-xl text-muted">{description}</p> : null}
      </div>
      {link ? (
        <Link href={link.href} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
          {link.label} <ArrowRight aria-hidden className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}
