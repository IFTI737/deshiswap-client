import type { Metadata } from 'next';
import Link from 'next/link';
import { MessagePage } from '@/components/shared/MessagePage';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'No access' };

export default function UnauthorizedPage() {
  return (
    <MessagePage code="403" title="You cannot open this page" text="It belongs to another type of account. Your own dashboard has everything you can use.">
      <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
        Go to my dashboard
      </Link>
      <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
        Back to home
      </Link>
    </MessagePage>
  );
}
