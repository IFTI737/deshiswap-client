import type { Metadata } from 'next';
import { SellerApplicationPanel } from '@/components/auth/SellerApplicationForm';
import { PageHeader } from '@/components/dashboard/PageHeader';

export const metadata: Metadata = { title: 'Become a Seller' };

export default function UserBecomeSellerPage() {
  return (
    <>
      <PageHeader title="Become a Seller" description="Send an application and see its status here." />
      <div className="max-w-2xl">
        <SellerApplicationPanel />
      </div>
    </>
  );
}
