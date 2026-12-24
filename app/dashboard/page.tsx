import { redirectToDashboard } from '@/lib/session';

/** /dashboard sends every user to the dashboard of their own role. */
export default async function DashboardPage() {
  return redirectToDashboard();
}
