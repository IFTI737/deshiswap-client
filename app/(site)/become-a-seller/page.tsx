import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SellerApplicationPanel } from '@/components/auth/SellerApplicationForm';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Become a Seller' };

const STEPS = ['Tell us about your shop and add your NID.', 'An admin checks the application.', 'Post your first listing and start selling.'];

export default async function BecomeSellerPage() {
  const user = await requireUser();
  if (user.role === 'admin') redirect('/dashboard/admin');
  if (user.role === 'seller') redirect('/dashboard/seller');

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:py-16">
      <div>
        <h1 className="text-4xl font-bold sm:text-5xl">Become a seller</h1>
        <p className="mt-3 text-lg text-muted">Selling is free to start. We only need to know who you are, so buyers can trust you.</p>
        <ol className="mt-8 space-y-4">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary font-heading text-lg font-bold text-white">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <SellerApplicationPanel />
    </div>
  );
}
