import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import '@fontsource-variable/anek-latin/standard.css';
import '@fontsource-variable/anek-bangla';
import '@fontsource-variable/hanken-grotesk';
import { WishlistProvider } from '@/lib/wishlist';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'DeshiSwap | Buy and sell pre-owned goods in Bangladesh', template: '%s | DeshiSwap' },
  description:
    'A community marketplace for second-hand phones, furniture, books and more, with checked sellers, approved listings and secure payment.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col antialiased">
        <WishlistProvider>{children}</WishlistProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
