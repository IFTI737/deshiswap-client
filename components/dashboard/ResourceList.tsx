'use client';

import { useCallback, type ReactNode } from 'react';
import { Search, type LucideIcon } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { apiPaginated, type Paginated } from '@/lib/api';
import { useDebouncedInput, useListQuery, usePaginatedList } from '@/lib/list-query';
import { DataTable, TableSkeleton, type Column } from './DataTable';

export interface ListFilter {
  name: string;
  label: string;
  /** Leave out for a date box. */
  options?: readonly (readonly [value: string, label: string])[];
  /** Text of the choice that changes nothing. "All" when left out. */
  emptyLabel?: string;
}

interface ResourceListProps<T> {
  endpoint: string;
  itemName: string;
  columns: (reload: () => void) => Column<T>[];
  searchPlaceholder?: string;
  filters?: ListFilter[];
  empty: { icon: LucideIcon; title: string; description: string; action?: ReactNode };
  summary?: (response: Paginated<T>) => ReactNode;
}

/** Search, filters, table and pages for every list in the dashboards. The API does the work. */
export function ResourceList<T extends { _id: string }>({
  endpoint,
  itemName,
  columns,
  searchPlaceholder,
  filters = [],
  empty,
  summary,
}: ResourceListProps<T>) {
  const { page, get, update } = useListQuery();
  const search = searchPlaceholder ? get('search') : '';
  const [searchInput, setSearchInput] = useDebouncedInput(search, useCallback((value: string) => update({ search: value }), [update]));

  const values = Object.fromEntries(filters.map(({ name }) => [name, get(name)]));
  const { response, error, isLoading, reload } = usePaginatedList<T>(apiPaginated, endpoint, { ...values, search, page: String(page) });

  const hasFilters = Boolean(search) || Object.values(values).some(Boolean);
  const clear = () => update({ search: '', ...Object.fromEntries(filters.map(({ name }) => [name, ''])) });

  return (
    <div className="space-y-4">
      {response && summary ? summary(response) : null}

      {searchPlaceholder || filters.length > 0 ? (
        <div className="flex flex-wrap items-end gap-3 rounded-card border bg-surface p-4">
          {searchPlaceholder ? (
            <label className="min-w-56 flex-1 text-sm font-semibold">
              Search
              <span className="relative mt-1.5 block font-normal">
                <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <Input type="search" maxLength={100} placeholder={searchPlaceholder} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} className="pl-9" />
              </span>
            </label>
          ) : null}
          {filters.map(({ name, label, options, emptyLabel = 'All' }) => (
            <label key={name} className="min-w-36 flex-1 text-sm font-semibold sm:flex-none">
              {label}
              {options ? (
                <Select value={values[name]} onChange={(event) => update({ [name]: event.target.value })} className="mt-1.5 font-normal">
                  <option value="">{emptyLabel}</option>
                  {options.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input type="date" value={values[name]} onChange={(event) => update({ [name]: event.target.value })} className="mt-1.5 font-normal" />
              )}
            </label>
          ))}
          {hasFilters ? (
            <Button variant="ghost" className="h-11" onClick={clear}>
              Clear
            </Button>
          ) : null}
        </div>
      ) : null}

      {isLoading ? (
        <TableSkeleton />
      ) : error || !response ? (
        <ErrorState message={error ?? 'This list could not be loaded.'} onRetry={reload} />
      ) : response.data.length === 0 ? (
        <EmptyState
          {...(hasFilters || page > 1
            ? { icon: Search, title: 'Nothing matches', description: 'Try another search or fewer filters.', action: <Button variant="outline" onClick={() => (hasFilters ? clear() : update({ page: '1' }))}>Show all</Button> }
            : empty)}
        />
      ) : (
        <div className="overflow-hidden rounded-card border bg-surface">
          <DataTable columns={columns(reload)} rows={response.data} rowKey={(row) => row._id} />
          <div className="border-t px-4 py-3">
            <Pagination pagination={response.pagination} itemName={itemName} onPageChange={(next) => update({ page: String(next) })} />
          </div>
        </div>
      )}
    </div>
  );
}
