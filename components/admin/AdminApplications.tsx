'use client';

import { useState } from 'react';
import { Check, FileText, Inbox, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFile, apiPaginated, apiSend, errorMessage } from '@/lib/api';
import type { SellerApplication } from '@/lib/api-types';
import { formatDate } from '@/lib/format';
import { usePaginatedList } from '@/lib/list-query';
import { runAction } from '@/lib/run-action';

/** The tab is opened first, because browsers block new tabs that open after waiting. */
const openDocument = async (id: string) => {
  const tab = window.open('', '_blank');
  try {
    const url = URL.createObjectURL(await apiFile(`/admin/seller-applications/${id}/document`));
    if (tab) tab.location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    tab?.close();
    toast.error(errorMessage(error));
  }
};

/** Applications that wait for an answer. */
export function AdminApplications({ onReviewed }: { onReviewed: () => void }) {
  const [page, setPage] = useState(1);
  const [current, setCurrent] = useState<{ application: SellerApplication; status: 'approved' | 'rejected' } | null>(null);
  const { response, error, isLoading, reload } = usePaginatedList<SellerApplication>(apiPaginated, '/admin/seller-applications', {
    status: 'pending',
    limit: '6',
    page: String(page),
  });

  if (isLoading) return <Skeleton className="h-44 rounded-card" />;
  if (error || !response) return <ErrorState message={error ?? 'Applications could not be loaded'} onRetry={reload} />;
  if (response.data.length === 0) {
    return <EmptyState icon={Inbox} title="No applications waiting" description="New seller applications will show up here." />;
  }

  const isApproval = current?.status === 'approved';

  return (
    <div className="space-y-4">
      <ul className="grid gap-4 xl:grid-cols-2">
        {response.data.map((application) => (
          <li key={application._id} className="flex flex-col rounded-card border bg-surface p-5">
            <p className="text-lg font-semibold">{application.businessName}</p>
            <p className="text-sm break-all text-muted">
              {application.userId?.name ?? 'Deleted user'} · {application.userId?.email} · {formatDate(application.createdAt)}
            </p>
            <p className="mt-3 flex-1">{application.businessDescription}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => setCurrent({ application, status: 'approved' })}>
                <Check /> Approve
              </Button>
              <Button size="sm" variant="danger-outline" onClick={() => setCurrent({ application, status: 'rejected' })}>
                <X /> Reject
              </Button>
              <Button size="sm" variant="outline" disabled={!application.hasDocument} onClick={() => openDocument(application._id)}>
                <FileText /> {application.hasDocument ? 'Open document' : 'No document yet'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {response.pagination.totalPages > 1 ? <Pagination pagination={response.pagination} itemName="application" onPageChange={setPage} /> : null}

      {current ? (
        <ConfirmDialog
          open
          onOpenChange={() => setCurrent(null)}
          title={isApproval ? 'Approve this seller?' : 'Reject this application?'}
          description={
            isApproval
              ? `${current.application.businessName} can post listings right away.${current.application.hasDocument ? '' : ' Careful: no NID was uploaded yet.'}`
              : 'The applicant sees your reason and can apply again.'
          }
          confirmLabel={isApproval ? 'Approve' : 'Reject'}
          tone={isApproval ? 'default' : 'danger'}
          reasonLabel={isApproval ? undefined : 'Reason'}
          onConfirm={(reason) =>
            runAction(
              () => apiSend('PATCH', `/admin/seller-applications/${current.application._id}/status`, { status: current.status, ...(isApproval ? {} : { reason }) }),
              isApproval ? 'Seller approved' : 'Application rejected',
              () => {
                reload();
                onReviewed();
              }
            )
          }
        />
      ) : null}
    </div>
  );
}
