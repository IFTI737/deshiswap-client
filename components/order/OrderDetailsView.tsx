'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Panel } from '@/components/dashboard/Panel';
import { SafeImage } from '@/components/shared/SafeImage';
import { ErrorState } from '@/components/shared/StateMessage';
import { Stars } from '@/components/shared/Stars';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { apiSend, errorMessage } from '@/lib/api';
import type { OrderDetails } from '@/lib/api-types';
import { CONDITION_LABELS, formatDateTime, formatPrice, shortId } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { OrderActions } from './OrderActions';

const STEP_TEXT = {
  pending: 'Order placed',
  confirmed: 'Payment confirmed',
  shipped: 'Shipped by the seller',
  delivered: 'Delivered',
  cancelled: 'Order cancelled',
  refunded: 'Money refunded',
};

function RefundDecision({ order, onChanged }: { order: OrderDetails; onChanged: () => void }) {
  const [decision, setDecision] = useState<'approved' | 'rejected' | null>(null);
  const isApproval = decision === 'approved';

  const confirm = async () => {
    try {
      await apiSend('PATCH', `/admin/orders/${order._id}/refund-request`, { status: decision });
      toast.success(isApproval ? 'The money was refunded' : 'Refund request rejected');
      onChanged();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Button onClick={() => setDecision('approved')}>Approve refund</Button>
      <Button variant="danger-outline" onClick={() => setDecision('rejected')}>
        Reject
      </Button>
      {decision ? (
        <ConfirmDialog
          open
          onOpenChange={() => setDecision(null)}
          title={isApproval ? `Refund ${formatPrice(order.amount)}?` : 'Reject this request?'}
          description={
            isApproval
              ? 'Stripe sends the full amount back to the buyer. This cannot be undone.'
              : 'The buyer and the seller get a notification. The buyer cannot ask again for this order.'
          }
          confirmLabel={isApproval ? 'Refund the buyer' : 'Reject request'}
          tone={isApproval ? 'default' : 'danger'}
          onConfirm={confirm}
        />
      ) : null}
    </div>
  );
}

export function OrderDetailsView({ orderId, viewer, backHref }: { orderId: string; viewer: { id: string; role: string }; backHref: string }) {
  const { data: order, error, isLoading, reload } = useApi<OrderDetails>(`/orders/${orderId}`);

  if (isLoading) {
    return (
      <div role="status" className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <span className="sr-only">Loading order</span>
        <Skeleton className="h-96 rounded-card" />
        <Skeleton className="h-96 rounded-card" />
      </div>
    );
  }
  if (error || !order) return <ErrorState message={error ?? 'Order not found'} onRetry={reload} />;

  const isBuyer = order.buyerId?._id === viewer.id;
  const isAdmin = viewer.role === 'admin';
  const { shippingAddress: address, payment, refundRequest } = order;

  return (
    <div>
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft aria-hidden className="size-4" /> Back
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">Order {shortId(order._id)}</h1>
        <StatusBadge status={order.status} />
        <StatusBadge status={order.paymentStatus} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Panel title="Product">
            <div className="flex gap-4">
              <span className="relative size-28 shrink-0 overflow-hidden rounded-lg bg-soft">
                <SafeImage src={order.listing.image} alt="" sizes="112px" />
              </span>
              <div className="min-w-0">
                <p className="text-lg font-semibold">{order.listing.title}</p>
                <p className="text-sm text-muted">{CONDITION_LABELS[order.listing.condition]}</p>
                <p className="price-tag mt-2 text-lg">{formatPrice(order.amount)}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 empty:hidden">
              {isAdmin ? null : <OrderActions order={order} side={isBuyer ? 'buyer' : 'seller'} onChanged={reload} showRefund />}
              {payment ? (
                <Button variant="outline" onClick={() => downloadReceiptSafely(order)}>
                  <Download /> Download receipt
                </Button>
              ) : null}
            </div>
          </Panel>

          {refundRequest ? (
            <Panel title="Refund request" action={<StatusBadge status={refundRequest.status} label={{ requested: 'Waiting', approved: 'Approved', rejected: 'Rejected' }[refundRequest.status]} />}>
              <p>{refundRequest.reason}</p>
              <p className="mt-1 text-sm text-muted">Sent on {formatDateTime(refundRequest.requestedAt)}</p>
              {isAdmin && refundRequest.status === 'requested' ? <RefundDecision order={order} onChanged={reload} /> : null}
            </Panel>
          ) : null}

          <Panel title="Timeline">
            <ol className="space-y-4">
              {order.timeline.map((step, index) => (
                <li key={`${step.status}-${index}`} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-white">
                    <Check aria-hidden className="size-4" />
                  </span>
                  <span>
                    <span className="block font-semibold">{STEP_TEXT[step.status]}</span>
                    <span className="block text-sm text-muted">{formatDateTime(step.at)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          {order.review ? (
            <Panel title="Review" action={<Stars rating={order.review.rating} />}>
              <p>{order.review.comment}</p>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-5">
          <Panel title="Payment">
            <dl className="space-y-3 text-sm">
              {[
                ['Amount', formatPrice(order.amount)],
                ['Status', <StatusBadge key="status" status={order.paymentStatus} />],
                ...(payment ? [['Transaction', payment.transactionId], ['Method', 'Card (Stripe)'], ['Paid on', formatDateTime(payment.paidAt)]] : []),
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-semibold break-all">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Deliver to">
            <address className="space-y-0.5 not-italic">
              <p className="font-semibold">{address.name}</p>
              <p>{address.phone}</p>
              <p>
                {address.address}, {address.city}
              </p>
              {address.note ? <p className="pt-2 text-sm text-muted">Note: {address.note}</p> : null}
            </address>
          </Panel>

          {isBuyer ? null : (
            <Panel title="Buyer">
              <p className="font-semibold">{order.buyerId?.name ?? 'Deleted user'}</p>
              <p className="text-sm break-all text-muted">{order.buyerId?.email}</p>
            </Panel>
          )}
          {isBuyer || isAdmin ? (
            <Panel title="Seller">
              <p className="font-semibold">{order.sellerId?.businessName ?? order.sellerId?.name ?? 'Deleted user'}</p>
              <p className="text-sm break-all text-muted">{order.sellerId?.email}</p>
              {order.sellerId?.phone ? <p className="text-sm text-muted">{order.sellerId.phone}</p> : null}
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const downloadReceiptSafely = async (order: OrderDetails) => {
  try {
    const { downloadReceipt } = await import('@/lib/receipt');
    await downloadReceipt(order);
  } catch {
    toast.error('The receipt could not be created. Please try again.');
  }
};
