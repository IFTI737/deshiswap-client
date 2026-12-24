import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/AuthShell';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { LoginForm } from '@/components/auth/LoginForm';
import { isGoogleEnabled } from '@/lib/auth';
import { safeRedirect } from '@/lib/safe-redirect';
import { getSessionUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Login' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string; error?: string }> }) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);
  if (await getSessionUser()) redirect(redirectTo);

  return (
    <AuthShell title="Login" description="Welcome back. Your orders and saved listings are waiting.">
      {params.error ? (
        <p role="alert" className="mb-4 rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          Google login did not work. Please try again or use your email.
        </p>
      ) : null}
      <LoginForm redirectTo={redirectTo} />
      {isGoogleEnabled ? <GoogleButton redirectTo={redirectTo} /> : null}
    </AuthShell>
  );
}
