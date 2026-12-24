import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';
import { Logo } from './Logo';
import { NewsletterForm } from './NewsletterForm';
import { SocialIcons } from './SocialIcons';

const COLUMNS = [
  [
    'Marketplace',
    [
      ['/listings', 'Browse listings'],
      ['/categories', 'Categories'],
      ['/become-a-seller', 'Become a seller'],
    ],
  ],
  [
    'DeshiSwap',
    [
      ['/about', 'About us'],
      ['/contact', 'Contact'],
      ['/terms', 'Terms'],
    ],
  ],
] as const;

export function Footer() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <footer className="mt-auto bg-primary-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.4fr]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs text-white/75">Buy and sell pre-owned goods, the deshi way.</p>
          <div className="mt-5">
            <SocialIcons />
          </div>
        </div>

        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-lg font-bold">{title}</h2>
            <ul className="mt-3 space-y-2.5">
              {links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-white/75 hover:text-marigold">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-lg font-bold">Newsletter</h2>
          <p className="mt-3 text-white/75">Fresh listings and selling tips, once a month.</p>
          <NewsletterForm />
          <ul className="mt-5 space-y-2 text-white/75">
            <li className="flex items-center gap-2">
              <MapPin aria-hidden className="size-4" /> Dhaka, Bangladesh
            </li>
            {email ? (
              <li className="flex items-center gap-2">
                <Mail aria-hidden className="size-4" />
                <a href={`mailto:${email}`} className="break-all hover:text-marigold">
                  {email}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <p className="border-t border-white/12 px-4 py-5 text-center text-sm text-white/65">
        © {new Date().getFullYear()} DeshiSwap. All rights reserved.
      </p>
    </footer>
  );
}
