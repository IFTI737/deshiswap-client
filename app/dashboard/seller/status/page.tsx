import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SellerApplicationPanel } from '@/components/auth/SellerApplicationForm';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Seller Status' };

export default async function SellerStatusPage() {
  const { sellerStatus } = await requireUser('seller');
  if (sellerStatus === 'approved') redirect('/dashboard/seller');

  return (
    <>
      <PageHeader title="Seller Status" description="Selling opens after an admin approves you. You can already buy, save listings and edit your profile." />
      <div className="max-w-2xl">
        {sellerStatus === 'suspended' ? (
          <p className="rounded-card border border-danger/20 bg-danger-soft p-6">
            <strong className="block text-lg">Your seller account is suspended.</strong>
            Your listings are hidden and you cannot post new ones. Please contact us if you think this is a mistake.
          </p>
        ) : (
          <SellerApplicationPanel />
        )}
      </div>
    </>
  );
}
