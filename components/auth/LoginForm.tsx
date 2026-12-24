'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { forgetToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { clearErrorOnEdit, emailError } from '@/lib/validation';
import { PasswordInput } from './PasswordInput';

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = { email: emailError(email), password: password ? '' : 'Enter your password' };
    setErrors(found);
    if (found.email || found.password) return;

    setIsBusy(true);
    const { error } = await authClient.signIn.email({ email: email.trim(), password });
    if (error) {
      setErrors({
        form: error.status === 401 ? 'The email or password is not correct.' : (error.message ?? 'Login failed. Please try again.'),
      });
      setIsBusy(false);
      return;
    }
    forgetToken();
    toast.success('Welcome back');
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="space-y-4">
      {errors.form ? (
        <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {errors.form}
        </p>
      ) : null}
      <Field id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          aria-invalid={Boolean(errors.email)}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          value={password}
          aria-invalid={Boolean(errors.password)}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {isBusy ? <Spinner /> : null} {isBusy ? 'Logging in' : 'Login'}
      </Button>
      <p className="text-center text-sm text-muted">
        New here?{' '}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
