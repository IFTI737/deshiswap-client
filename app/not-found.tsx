import Link from 'next/link';
import { Footer } from '@/components/shared/Footer';
import { MessagePage } from '@/components/shared/MessagePage';
import { Navbar } from '@/components/shared/Navbar';
import { buttonVariants } from '@/components/ui/button';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <MessagePage code="404" title="This page is not here" text="The link may be old, or the product was sold or removed.">
          <Link href="/" className={buttonVariants({ size: 'lg' })}>
            Back to home
          </Link>
          <Link href="/listings" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Browse listings
          </Link>
        </MessagePage>
      </main>
      <Footer />
    </>
  );
}
