import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export const metadata: Metadata = { title: 'Profile' };

export default function SellerProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Your personal and business details." />
      <ProfileForm />
    </>
  );
}
