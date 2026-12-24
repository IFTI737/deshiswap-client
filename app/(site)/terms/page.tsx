import type { Metadata } from 'next';
import { PageIntro } from '@/components/shared/PageIntro';

export const metadata: Metadata = { title: 'Terms' };

const TERMS = [
  ['Your account', 'Use your real name and keep your password private. Admins can ban accounts that cheat other people or break these terms.'],
  ['Selling', 'You may sell only things that belong to you. Describe the condition honestly and use your own photos. Every listing and every later change is reviewed before buyers can see it.'],
  ['What you cannot sell', 'Weapons, medicine, stolen goods, fake documents, live animals and anything that is illegal in Bangladesh.'],
  ['Buying and payment', 'The price on the listing is the price you pay. Payments go through Stripe. A product is reserved for you for about 30 minutes while you pay.'],
  ['Delivery', 'The seller ships after the payment is confirmed. Mark the order as delivered only after you have checked the product.'],
  ['Refunds', 'You can ask for a refund on a paid order from the order page. An admin reads your reason and decides. Approved refunds go back to the card you used.'],
  ['Reviews', 'You can review a seller once for each delivered order. We remove reviews that are abusive or false.'],
  ['Your data', 'Sellers see your delivery address only after you pay. NID documents are visible only to admins and are used only to check seller applications.'],
] as const;

export default function TermsPage() {
  return (
    <>
      <PageIntro title="Terms of use" description="The rules that keep buying and selling fair for everyone." />
      <ol className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6">
        {TERMS.map(([title, text]) => (
          <li key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-lg text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
