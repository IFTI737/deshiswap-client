import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/AuthShell';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { isGoogleEnabled } from '@/lib/auth';
import { getSessionUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Register' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  if (await getSessionUser()) redirect('/dashboard');
  const { type } = await searchParams;

  return (
    <AuthShell title="Create your account" description="One account for buying, selling and tracking your orders.">
      <RegisterForm initialType={type === 'sell' ? 'sell' : 'buy'} />
      {isGoogleEnabled ? <GoogleButton redirectTo="/dashboard" /> : null}
    </AuthShell>
  );
}
