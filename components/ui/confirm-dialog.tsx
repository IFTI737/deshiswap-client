'use client';

import { useState, type ReactNode } from 'react';
import { Button } from './button';
import { Dialog } from './dialog';
import { Field, Textarea } from './form';
import { Spinner } from './spinner';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  /** Asks for a text (for example a rejection reason) with this label. */
  reasonLabel?: string;
  reasonMinLength?: number;
  /** Return true when it worked, so the dialog can close. */
  onConfirm: (reason: string) => Promise<boolean>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  tone = 'default',
  reasonLabel,
  reasonMinLength = 5,
  onConfirm,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const isReasonMissing = Boolean(reasonLabel) && reason.trim().length < reasonMinLength;

  const confirm = async () => {
    setIsBusy(true);
    const isDone = await onConfirm(reason.trim());
    setIsBusy(false);
    if (isDone) {
      setReason('');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && onOpenChange(next)} title={title} description={description}>
      {reasonLabel ? (
        <Field id="confirm-reason" label={reasonLabel} hint={`At least ${reasonMinLength} characters`} className="mb-5">
          <Textarea id="confirm-reason" value={reason} maxLength={300} onChange={(event) => setReason(event.target.value)} />
        </Field>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={isBusy} onClick={() => onOpenChange(false)}>
          Go back
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'default'} disabled={isBusy || isReasonMissing} onClick={confirm}>
          {isBusy ? <Spinner /> : null}
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
