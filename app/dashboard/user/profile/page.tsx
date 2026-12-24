import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export const metadata: Metadata = { title: 'Profile' };

export default function UserProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Your phone and address fill in the checkout for you." />
      <ProfileForm />
    </>
  );
}
