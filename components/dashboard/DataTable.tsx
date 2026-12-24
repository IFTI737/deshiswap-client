import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}

/** A table on wide screens and labelled cards on phones, from the same columns. */
export function DataTable<T>({ columns, rows, rowKey }: DataTableProps<T>) {
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-background text-muted">
            <tr>
              {columns.map(({ header }) => (
                <th key={header} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-background">
                {columns.map(({ header, cell }) => (
                  <td key={header} className="px-4 py-3 align-middle">
                    {cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y lg:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)}>
            <dl className="space-y-2.5 px-4 py-4 text-sm">
              {columns.map(({ header, cell }) => (
                <div key={header} className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-muted">{header}</dt>
                  <dd className="min-w-0 text-right break-words">{cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

export function TableSkeleton() {
  return (
    <div role="status" className="space-y-3 rounded-card border bg-surface p-4">
      <span className="sr-only">Loading</span>
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-12" />
      ))}
    </div>
  );
}

/** Small picture and title, used in the first column of most tables. */
export function ProductCell({ image, title, children }: { image: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <span className="flex items-center gap-3 max-lg:flex-row-reverse">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-soft">{image}</span>
      <span className="min-w-0">
        <span className="line-clamp-2 font-semibold">{title}</span>
        {children ? <span className="block text-muted">{children}</span> : null}
      </span>
    </span>
  );
}
