'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ProfileImagePicker } from '@/components/shared/ImagePicker';
import { ErrorState } from '@/components/shared/StateMessage';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage, uploadImage } from '@/lib/api';
import type { UserProfile } from '@/lib/api-types';
import { useSession } from '@/lib/auth-client';
import { formatDate } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/roles';
import { useApi } from '@/lib/use-api';
import { clearErrorOnEdit, businessDescriptionError, businessNameError, nameError, phoneError } from '@/lib/validation';

function ProfileFields({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const { refetch } = useSession();
  const isSelling = profile.sellerStatus === 'approved';
  const [values, setValues] = useState({
    name: profile.name,
    phone: profile.phone ?? '',
    address: profile.address ?? '',
    businessName: profile.businessName ?? '',
    businessDescription: profile.businessDescription ?? '',
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<typeof values>>({});
  const [isBusy, setIsBusy] = useState(false);

  const control = (name: keyof typeof values) => ({
    id: name,
    value: values[name],
    'aria-invalid': Boolean(errors[name]),
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      name: nameError(values.name),
      phone: values.phone.trim() ? phoneError(values.phone) : '',
      ...(isSelling
        ? { businessName: businessNameError(values.businessName), businessDescription: businessDescriptionError(values.businessDescription) }
        : {}),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setIsBusy(true);
    try {
      const { businessName, businessDescription, ...personal } = values;
      await apiSend('PATCH', '/users/me', {
        ...personal,
        ...(isSelling ? { businessName, businessDescription } : {}),
        ...(photo ? { image: await uploadImage(photo) } : {}),
      });
      toast.success('Profile updated');
      await refetch();
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="max-w-2xl space-y-5 rounded-card border bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProfileImagePicker name={values.name} image={profile.image} file={photo} onChange={setPhoto} />
        <div className="text-sm text-muted">
          <p className="font-semibold text-ink">{ROLE_LABELS[profile.role]} account</p>
          <p>Member since {formatDate(profile.createdAt)}</p>
          {profile.sellerStatus ? <StatusBadge status={profile.sellerStatus} /> : null}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={errors.name}>
          <Input {...control('name')} autoComplete="name" maxLength={60} />
        </Field>
        <Field id="email" label="Email">
          <Input id="email" value={profile.email} disabled />
        </Field>
        <Field id="phone" label="Mobile number" error={errors.phone}>
          <Input {...control('phone')} type="tel" autoComplete="tel" placeholder="01712345678" />
        </Field>
        <Field id="address" label="Address">
          <Input {...control('address')} autoComplete="street-address" maxLength={200} />
        </Field>
      </div>
      {isSelling ? (
        <fieldset className="space-y-5 border-t pt-5">
          <legend className="sr-only">Business details</legend>
          <Field id="businessName" label="Business name" error={errors.businessName}>
            <Input {...control('businessName')} maxLength={80} />
          </Field>
          <Field id="businessDescription" label="Business description" error={errors.businessDescription}>
            <Textarea {...control('businessDescription')} maxLength={500} />
          </Field>
        </fieldset>
      ) : null}
      <Button type="submit" size="lg" disabled={isBusy}>
        {isBusy ? <Spinner /> : null} Save changes
      </Button>
    </form>
  );
}

export function ProfileForm() {
  const { data, error, isLoading, reload } = useApi<UserProfile>('/users/me');
  if (isLoading) return <Skeleton className="h-96 max-w-2xl rounded-card" />;
  if (error || !data) return <ErrorState message={error ?? 'Your profile could not be loaded'} onRetry={reload} />;
  return <ProfileFields profile={data} />;
}
