import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { requireUser } from '@/lib/session';

export default async function UserDashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser('user');
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
