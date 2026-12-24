'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage } from '@/lib/api';
import type { Order } from '@/lib/api-types';
import { payForOrder } from './CheckoutForm';
import { ReviewDialog } from './ReviewDialog';

type Step = 'shipped' | 'delivered' | 'cancelled' | 'refund';

const DIALOGS: Record<Step, { title: string; description: string; confirmLabel: string; success: string; tone?: 'danger' }> = {
  shipped: {
    title: 'Mark as shipped?',
    description: 'Do this only after you handed the product to a courier or are bringing it yourself. The buyer gets a notification.',
    confirmLabel: 'Yes, it is shipped',
    success: 'Order marked as shipped',
  },
  delivered: {
    title: 'Mark as delivered?',
    description: 'This finishes the order. Please make sure the buyer has the product.',
    confirmLabel: 'Yes, it is delivered',
    success: 'Order marked as delivered',
  },
  cancelled: {
    title: 'Cancel this order?',
    description: 'You have not paid yet, so nothing will be charged. The product becomes available to other buyers.',
    confirmLabel: 'Cancel order',
    success: 'Order cancelled',
    tone: 'danger',
  },
  refund: {
    title: 'Ask for a refund',
    description: 'An admin will read your reason and decide. An approved refund goes back to the card you used.',
    confirmLabel: 'Send request',
    success: 'Refund request sent',
    tone: 'danger',
  },
};

interface OrderActionsProps {
  order: Order;
  side: 'buyer' | 'seller';
  onChanged: () => void;
  size?: 'sm' | 'default';
  /** The details page also offers refunds; the tables stay short. */
  showRefund?: boolean;
}

export function OrderActions({ order, side, onChanged, size = 'default', showRefund = false }: OrderActionsProps) {
  const [step, setStep] = useState<Step | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const isBuyer = side === 'buyer';
  const isWaitingForRefund = order.refundRequest?.status === 'requested';
  const isUnpaid = order.status === 'pending' && order.paymentStatus !== 'paid';

  const pay = async () => {
    setIsPaying(true);
    try {
      await payForOrder(order._id);
    } catch (error) {
      toast.error(errorMessage(error));
      setIsPaying(false);
      onChanged();
    }
  };

  const confirm = async (reason: string): Promise<boolean> => {
    if (!step) return false;
    try {
      if (step === 'refund') await apiSend('POST', `/orders/${order._id}/refund-request`, { reason });
      else await apiSend('PATCH', `/orders/${order._id}/status`, { status: step });
      toast.success(DIALOGS[step].success);
      onChanged();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  return (
    <>
      {isBuyer && isUnpaid ? (
        <>
          <Button size={size} disabled={isPaying} onClick={pay}>
            {isPaying ? <Spinner /> : null} Pay now
          </Button>
          <Button size={size} variant="danger-outline" disabled={isPaying} onClick={() => setStep('cancelled')}>
            Cancel
          </Button>
        </>
      ) : null}
      {!isBuyer && order.status === 'confirmed' && !isWaitingForRefund ? (
        <Button size={size} onClick={() => setStep('shipped')}>
          Mark as shipped
        </Button>
      ) : null}
      {order.status === 'shipped' && !isWaitingForRefund ? (
        <Button size={size} onClick={() => setStep('delivered')}>
          Mark as delivered
        </Button>
      ) : null}
      {isBuyer && order.status === 'delivered' && !order.isReviewed ? (
        <Button size={size} variant="accent" onClick={() => setIsReviewing(true)}>
          Leave a review
        </Button>
      ) : null}
      {showRefund && isBuyer && order.paymentStatus === 'paid' && !order.refundRequest ? (
        <Button size={size} variant="danger-outline" onClick={() => setStep('refund')}>
          Ask for a refund
        </Button>
      ) : null}

      {step ? (
        <ConfirmDialog
          open
          onOpenChange={() => setStep(null)}
          {...DIALOGS[step]}
          reasonLabel={step === 'refund' ? 'What went wrong?' : undefined}
          reasonMinLength={10}
          onConfirm={confirm}
        />
      ) : null}
      {isReviewing ? <ReviewDialog order={order} onClose={() => setIsReviewing(false)} onSaved={onChanged} /> : null}
    </>
  );
}
