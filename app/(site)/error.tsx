'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { MessagePage } from '@/components/shared/MessagePage';
import { Button, buttonVariants } from '@/components/ui/button';

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => console.error(error), [error]);

  return (
    <MessagePage code="Oops" title="Something went wrong" text="The page could not be loaded. Please try again in a moment.">
      <Button size="lg" onClick={() => window.location.reload()}>
        Try again
      </Button>
      <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
        Back to home
      </Link>
    </MessagePage>
  );
}
