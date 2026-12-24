import Link from 'next/link';
import { MessagePage } from '@/components/shared/MessagePage';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <MessagePage code="404" title="We could not find that" text="The product was sold or removed, or the link is not correct.">
      <Link href="/listings" className={buttonVariants({ size: 'lg' })}>
        Browse listings
      </Link>
      <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
        Back to home
      </Link>
    </MessagePage>
  );
}
