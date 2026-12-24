import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/shared/ContactForm';
import { PageIntro } from '@/components/shared/PageIntro';

export const metadata: Metadata = { title: 'Contact' };

const HELP = [
  ['A problem with an order', 'Open the order and choose "Ask for a refund". That reaches our admins fastest.', '/dashboard', 'Go to your dashboard'],
  ['Selling on DeshiSwap', 'Apply with your shop details and NID. You get a notification after the review.', '/become-a-seller', 'Become a seller'],
  ['How the site works', 'Read how we check sellers, listings and payments.', '/about', 'About us'],
] as const;

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <>
      <PageIntro title="Contact us" description="Tell us what happened and we will help you sort it out." />
      <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">Quick help</h2>
          <ul className="mt-5 divide-y rounded-card border bg-surface">
            {HELP.map(([title, text, href, label]) => (
              <li key={title} className="p-5">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
                <Link href={href} className="mt-2 inline-block font-semibold text-primary hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-card border bg-surface p-5 shadow-card sm:p-7">
          <h2 className="mb-5 text-2xl font-bold">Write to us</h2>
          {email ? (
            <ContactForm email={email} />
          ) : (
            <p className="text-muted">Our email address will be added here soon. Until then, please use the quick help links.</p>
          )}
        </section>
      </div>
    </>
  );
}
