'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { FileUp, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { ErrorState } from '@/components/shared/StateMessage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { apiRequest, errorMessage } from '@/lib/api';
import type { SellerApplication } from '@/lib/api-types';
import { formatDate } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { clearErrorOnEdit, businessDescriptionError, businessNameError } from '@/lib/validation';

const DOCUMENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function ApplicationForm({ application, onSent }: { application: SellerApplication | null; onSent: () => void }) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState(application?.businessName ?? '');
  const [businessDescription, setBusinessDescription] = useState(application?.businessDescription ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ businessName?: string; businessDescription?: string; file?: string }>({});
  const [isBusy, setIsBusy] = useState(false);
  const hasDocument = application?.status === 'pending' && application.hasDocument;

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;
    const problem = !chosen
      ? ''
      : !DOCUMENT_TYPES.includes(chosen.type)
        ? 'The document must be a JPG, PNG, WebP or PDF file'
        : chosen.size > 2 * 1024 * 1024
          ? 'The document must be smaller than 2 MB'
          : '';
    setErrors((current) => ({ ...current, file: problem }));
    setFile(problem ? null : chosen);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      businessName: businessNameError(businessName),
      businessDescription: businessDescriptionError(businessDescription),
      file: file || hasDocument ? '' : 'Add a photo or PDF of your NID',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    const form = new FormData();
    form.set('businessName', businessName.trim());
    form.set('businessDescription', businessDescription.trim());
    if (file) form.set('file', file);

    setIsBusy(true);
    try {
      await apiRequest('/seller-applications', { method: 'POST', body: form });
      toast.success('Application sent. We will notify you after the review.');
      setFile(null);
      onSent();
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="space-y-4">
      <Field id="businessName" label="Shop or business name" error={errors.businessName}>
        <Input id="businessName" value={businessName} aria-invalid={Boolean(errors.businessName)} onChange={(event) => setBusinessName(event.target.value)} />
      </Field>
      <Field id="businessDescription" label="What will you sell?" hint="20 to 500 characters" error={errors.businessDescription}>
        <Textarea
          id="businessDescription"
          maxLength={500}
          value={businessDescription}
          aria-invalid={Boolean(errors.businessDescription)}
          onChange={(event) => setBusinessDescription(event.target.value)}
        />
      </Field>
      <Field id="document" label="NID or business document" error={errors.file} hint="JPG, PNG, WebP or PDF, up to 2 MB">
        <label className="relative flex cursor-pointer items-center gap-3 rounded-lg border border-dashed bg-background px-4 py-4 text-sm hover:border-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
          <FileUp aria-hidden className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 truncate font-medium">
            {file?.name ?? (hasDocument ? 'Document received. Choose a file to replace it.' : 'Choose a file')}
          </span>
          <input id="document" type="file" accept={DOCUMENT_TYPES.join(',')} onChange={chooseFile} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </Field>
      <p className="flex gap-2 text-sm text-muted">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0" /> Only DeshiSwap admins can open this document.
      </p>
      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {isBusy ? <Spinner /> : null}
        {application?.status === 'pending' ? 'Update application' : 'Send application'}
      </Button>
    </form>
  );
}

const MESSAGES = {
  pending: 'An admin will check your application soon. You can still buy products while you wait.',
  approved: 'Your application was approved. You can post listings now.',
  rejected: 'You can fix the problem below and apply again.',
};

/** Shows the current application (if there is one) and the form to send or change it. */
export function SellerApplicationPanel() {
  const { data, error, isLoading, reload } = useApi<SellerApplication | null>('/seller-applications/me');

  if (isLoading) return <Skeleton className="h-96 rounded-card" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const application = data ?? null;

  return (
    <div className="space-y-5">
      {application ? (
        <div className="rounded-card border bg-surface p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold">Your application</h2>
            <StatusBadge status={application.status} label={application.status === 'approved' ? 'Approved' : undefined} />
            <span className="text-sm text-muted">Sent on {formatDate(application.createdAt)}</span>
          </div>
          <p className="mt-2 text-muted">{MESSAGES[application.status]}</p>
          {application.rejectionReason ? (
            <p className="mt-3 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">Reason: {application.rejectionReason}</p>
          ) : null}
          {application.status === 'pending' && !application.hasDocument ? (
            <p className="mt-3 rounded-lg bg-marigold/20 px-4 py-3 text-sm font-medium">
              One step left: add a photo or PDF of your NID below.
            </p>
          ) : null}
        </div>
      ) : null}
      {application?.status !== 'approved' ? (
        <div className="rounded-card border bg-surface p-5 shadow-card sm:p-7">
          <ApplicationForm key={application?._id ?? 'new'} application={application} onSent={reload} />
        </div>
      ) : null}
    </div>
  );
}
