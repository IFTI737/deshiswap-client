import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/session';

/** Short link used in notifications. Opens the order inside the right dashboard. */
export default async function OrderLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  redirect(`/dashboard/${user.role}/orders/${(await params).id}`);
}
