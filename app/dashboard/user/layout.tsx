import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { requireUser } from '@/lib/session';

export default async function UserDashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser('user', 'seller');
  // A buyer who was approved as a seller continues in the seller dashboard.
  if (user.role === 'seller') redirect('/dashboard/seller');
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
