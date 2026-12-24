'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Store } from 'lucide-react';
import { toast } from 'sonner';
import { ProfileImagePicker } from '@/components/shared/ImagePicker';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, forgetToken, uploadImage } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { clearErrorOnEdit, businessDescriptionError, businessNameError, emailError, nameError, PASSWORD_RULE, passwordError } from '@/lib/validation';
import { PasswordInput } from './PasswordInput';

const ACCOUNT_TYPES = [
  ['buy', 'I want to Buy', 'Start shopping right away', ShoppingBag],
  ['sell', 'I want to Sell', 'An admin approves you first', Store],
] as const;

const EMPTY = { name: '', email: '', password: '', businessName: '', businessDescription: '' };
type Values = typeof EMPTY;

export function RegisterForm({ initialType }: { initialType: 'buy' | 'sell' }) {
  const router = useRouter();
  const [accountType, setAccountType] = useState(initialType);
  const [values, setValues] = useState(EMPTY);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<Values> & { form?: string }>({});
  const [isBusy, setIsBusy] = useState(false);
  const isSeller = accountType === 'sell';

  const set = (name: keyof Values) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [name]: event.target.value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: Partial<Values> = {
      name: nameError(values.name),
      email: emailError(values.email),
      password: passwordError(values.password),
      ...(isSeller
        ? {
            businessName: businessNameError(values.businessName),
            businessDescription: businessDescriptionError(values.businessDescription),
          }
        : {}),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setIsBusy(true);
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      accountType,
      ...(isSeller
        ? { businessName: values.businessName.trim(), businessDescription: values.businessDescription.trim() }
        : {}),
    });
    if (error) {
      setErrors({
        form: error.code?.startsWith('USER_ALREADY_EXISTS')
          ? 'An account with this email already exists. Try logging in.'
          : (error.message ?? 'Registration failed. Please try again.'),
      });
      setIsBusy(false);
      return;
    }

    forgetToken();
    if (photo) {
      // The account exists now, so a failed photo must not block the user.
      try {
        await apiSend('PATCH', '/users/me', { image: await uploadImage(photo) });
      } catch {
        toast.warning('Your account is ready, but the photo was not saved. You can add it in your profile.');
      }
    }
    toast.success(isSeller ? 'Account created. Add your NID to finish the application.' : 'Welcome to DeshiSwap');
    router.push(isSeller ? '/dashboard/seller/status' : '/dashboard/user');
    router.refresh();
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="space-y-4">
      {errors.form ? (
        <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {errors.form}
        </p>
      ) : null}

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">What brings you here?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ACCOUNT_TYPES.map(([value, label, hint, Icon]) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
                accountType === value ? 'border-primary bg-soft' : 'border-line hover:border-primary/40'
              )}
            >
              <input
                type="radio"
                name="accountType"
                value={value}
                checked={accountType === value}
                onChange={() => setAccountType(value)}
                className="sr-only"
              />
              <Icon aria-hidden className="size-6 shrink-0 text-primary" />
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <ProfileImagePicker name={values.name} file={photo} onChange={setPhoto} />

      <Field id="name" label="Full name" error={errors.name}>
        <Input id="name" autoComplete="name" value={values.name} aria-invalid={Boolean(errors.name)} onChange={set('name')} />
      </Field>
      <Field id="email" label="Email" error={errors.email}>
        <Input id="email" type="email" autoComplete="email" value={values.email} aria-invalid={Boolean(errors.email)} onChange={set('email')} />
      </Field>
      <Field id="password" label="Password" hint={PASSWORD_RULE} error={errors.password}>
        <PasswordInput id="password" autoComplete="new-password" value={values.password} aria-invalid={Boolean(errors.password)} onChange={set('password')} />
      </Field>

      {isSeller ? (
        <>
          <Field id="businessName" label="Shop or business name" error={errors.businessName}>
            <Input id="businessName" value={values.businessName} aria-invalid={Boolean(errors.businessName)} onChange={set('businessName')} />
          </Field>
          <Field
            id="businessDescription"
            label="What will you sell?"
            hint="Buyers see this on your listings. 20 to 500 characters."
            error={errors.businessDescription}
          >
            <Textarea
              id="businessDescription"
              maxLength={500}
              value={values.businessDescription}
              aria-invalid={Boolean(errors.businessDescription)}
              onChange={set('businessDescription')}
            />
          </Field>
        </>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {isBusy ? <Spinner /> : null} {isBusy ? 'Creating account' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
