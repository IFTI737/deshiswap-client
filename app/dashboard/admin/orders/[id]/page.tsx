import type { Metadata } from 'next';
import { OrderDetailsView } from '@/components/order/OrderDetailsView';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Order details' };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser('admin');
  return <OrderDetailsView orderId={(await params).id} viewer={{ id: user.id, role: user.role }} backHref="/dashboard/admin/orders" />;
}
