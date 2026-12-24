import type { ReactNode } from 'react';
import { CircleAlert, RotateCw, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed bg-surface px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-soft text-primary">
        <Icon aria-hidden className="size-6" />
      </span>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mt-1 max-w-sm text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-card border border-danger/20 bg-danger-soft px-6 py-12 text-center">
      <CircleAlert aria-hidden className="size-8 text-danger" />
      <p className="mt-3 max-w-md font-medium">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          <RotateCw /> Try again
        </Button>
      ) : null}
    </div>
  );
}
