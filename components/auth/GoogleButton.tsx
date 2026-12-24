'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';

export function GoogleButton({ redirectTo }: { redirectTo: string }) {
  const [isBusy, setIsBusy] = useState(false);

  const handleClick = async () => {
    setIsBusy(true);
    const { error } = await authClient.signIn.social({ provider: 'google', callbackURL: redirectTo, errorCallbackURL: '/login' });
    if (error) {
      toast.error(error.message ?? 'Google login is not available right now');
      setIsBusy(false);
    }
  };

  return (
    <>
      <div className="my-5 flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or
      </div>
      <Button variant="outline" size="lg" className="w-full" disabled={isBusy} onClick={handleClick}>
        {isBusy ? (
          <Spinner />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden className="size-5">
            <path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.2z" />
            <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8a6.7 6.7 0 0 1-10-3.5H2v2.8A11 11 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7H2a11 11 0 0 0 0 9.9z" />
            <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.1A11 11 0 0 0 2 7l3.7 2.9A6.6 6.6 0 0 1 12 5.4z" />
          </svg>
        )}
        Continue with Google
      </Button>
    </>
  );
}
