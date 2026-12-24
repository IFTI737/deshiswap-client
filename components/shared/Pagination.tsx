import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Pagination as PaginationState } from '@/lib/api-shared';
import { plural } from '@/lib/format';

interface PaginationProps {
  pagination: PaginationState;
  itemName: string;
  onPageChange: (page: number) => void;
}

/** First, last, current and neighbour pages; a gap is shown as "…". */
const visiblePages = (page: number, totalPages: number): (number | string)[] => {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])].filter((n) => n >= 1 && n <= totalPages);
  return pages.flatMap((n, index) => (index > 0 && n - pages[index - 1] > 1 ? [`gap-${n}`, n] : [n]));
};

export function Pagination({ pagination: { page, limit, total, totalPages }, itemName, onPageChange }: PaginationProps) {
  if (total === 0) return null;
  const start = (page - 1) * limit + 1;

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">
        {start} to {Math.min(page * limit, total)} of {plural(total, itemName)}
      </p>
      {totalPages > 1 ? (
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft />
          </Button>
          {visiblePages(page, totalPages).map((item) =>
            typeof item === 'number' ? (
              <Button
                key={item}
                size="icon"
                variant={item === page ? 'default' : 'ghost'}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            ) : (
              <span key={item} className="px-1 text-muted">
                …
              </span>
            )
          )}
          <Button variant="outline" size="icon" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            <ChevronRight />
          </Button>
        </div>
      ) : null}
    </nav>
  );
}
