import Link from 'next/link';
import { SafeImage } from '@/components/shared/SafeImage';
import type { Category } from '@/lib/api-types';
import { plural } from '@/lib/format';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/listings?category=${category.slug}`}
      className="group flex h-full items-center gap-4 rounded-card border bg-surface p-3 shadow-card transition-colors hover:border-primary/40"
    >
      <span className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-soft">
        <SafeImage src={category.image} alt="" sizes="96px" className="transition-transform duration-300 group-hover:scale-105" />
      </span>
      <span className="min-w-0">
        <span className="block font-heading text-xl font-bold group-hover:text-primary">{category.name}</span>
        <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{category.description}</span>
        <span className="mt-1.5 block text-sm font-semibold text-primary">{plural(category.listingCount, 'listing')}</span>
      </span>
    </Link>
  );
}

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <li key={category._id}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  );
}
