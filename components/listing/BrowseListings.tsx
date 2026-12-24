'use client';

import { useCallback, useState } from 'react';
import { SearchX, SlidersHorizontal } from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { Pagination } from '@/components/shared/Pagination';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { publicPaginated } from '@/lib/api';
import type { Category, Listing } from '@/lib/api-types';
import { CONDITION_LABELS, plural } from '@/lib/format';
import { useDebouncedInput, useListQuery, usePaginatedList } from '@/lib/list-query';
import { cn } from '@/lib/utils';
import { ListingCard, ListingGridSkeleton } from './ListingCard';

const SORTS = [
  ['newest', 'Newest first'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['popular', 'Most viewed'],
] as const;

const FILTERS = ['search', 'category', 'condition', 'location', 'minPrice', 'maxPrice'] as const;

/** Keeps only digits, so the price boxes never send text to the API. */
const digits = (value: string) => value.replace(/\D/g, '').slice(0, 7);

export function BrowseListings({ categories }: { categories: Category[] }) {
  const { page, get, update } = useListQuery();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filters = Object.fromEntries(FILTERS.map((name) => [name, get(name)])) as Record<(typeof FILTERS)[number], string>;
  const sort = SORTS.some(([value]) => value === get('sort')) ? get('sort') : 'newest';

  const [search, setSearch] = useDebouncedInput(filters.search, useCallback((value: string) => update({ search: value }), [update]));
  const [location, setLocation] = useDebouncedInput(filters.location, useCallback((value: string) => update({ location: value }), [update]));
  const [minPrice, setMinPrice] = useDebouncedInput(filters.minPrice, useCallback((value: string) => update({ minPrice: value }), [update]));
  const [maxPrice, setMaxPrice] = useDebouncedInput(filters.maxPrice, useCallback((value: string) => update({ maxPrice: value }), [update]));

  const { response, error, isLoading, reload } = usePaginatedList<Listing>(publicPaginated, '/listings', {
    ...filters,
    sort,
    page: String(page),
  });

  const activeCount = FILTERS.filter((name) => filters[name]).length;
  const clear = () => update(Object.fromEntries(FILTERS.map((name) => [name, ''])));
  const isPriceMixedUp = Boolean(minPrice && maxPrice) && Number(minPrice) > Number(maxPrice);

  const changePage = (next: number) => {
    update({ page: String(next) });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[17rem_1fr]">
      <div className="lg:sticky lg:top-22">
        <Button
          variant="outline"
          className="w-full lg:hidden"
          aria-expanded={isFilterOpen}
          onClick={() => setIsFilterOpen(!isFilterOpen)}
        >
          <SlidersHorizontal /> Filters {activeCount > 0 ? `(${activeCount})` : ''}
        </Button>

        <form
          aria-label="Filter listings"
          onSubmit={(event) => event.preventDefault()}
          className={cn('mt-3 space-y-4 rounded-card border bg-surface p-5 lg:mt-0 lg:block', !isFilterOpen && 'hidden')}
        >
          <Field id="search" label="Search">
            <Input id="search" type="search" maxLength={100} placeholder="Title or description" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <Field id="category" label="Category">
            <Select id="category" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="condition" label="Condition">
            <Select id="condition" value={filters.condition} onChange={(e) => update({ condition: e.target.value })}>
              <option value="">Any condition</option>
              {Object.entries(CONDITION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 text-sm font-semibold">Price in taka</legend>
            <div className="flex items-center gap-2">
              <Input aria-label="Lowest price" inputMode="numeric" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(digits(e.target.value))} />
              <span className="text-muted">to</span>
              <Input aria-label="Highest price" inputMode="numeric" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(digits(e.target.value))} />
            </div>
            {isPriceMixedUp ? <p className="text-sm text-danger">The lowest price is above the highest price.</p> : null}
          </fieldset>
          <Field id="location" label="Location">
            <Input id="location" maxLength={60} placeholder="Dhaka, Sylhet, Mirpur" value={location} onChange={(e) => setLocation(e.target.value)} />
          </Field>
          <Button variant="outline" className="w-full" disabled={activeCount === 0} onClick={clear}>
            Clear filters
          </Button>
        </form>
      </div>

      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-semibold">
            {response ? `${plural(response.pagination.total, 'listing')} found` : 'Searching...'}
          </p>
          <label className="flex items-center gap-2 text-sm font-semibold">
            Sort by
            <Select value={sort} onChange={(e) => update({ sort: e.target.value })} className="w-auto">
              {SORTS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        </div>

        {isLoading ? (
          <div className="[&>div]:xl:grid-cols-3">
            <ListingGridSkeleton count={6} />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : response && response.data.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {response.data.map((listing) => (
                <li key={listing._id}>
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Pagination pagination={response.pagination} itemName="listing" onPageChange={changePage} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No listings match"
            description="Try fewer filters, another word, or a wider price range."
            action={<Button onClick={() => update({ ...Object.fromEntries(FILTERS.map((name) => [name, ''])), page: '1' })}>Show all listings</Button>}
          />
        )}
      </div>
    </div>
  );
}
