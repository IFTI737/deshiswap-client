import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export const metadata: Metadata = { title: 'Profile' };

export default function AdminProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Your admin account." />
      <ProfileForm />
    </>
  );
}
