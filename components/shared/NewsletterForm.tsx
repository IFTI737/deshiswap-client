'use client';

import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

/** The assignment asks for the design only, so nothing is sent or stored. */
export function NewsletterForm() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    toast.info('Our newsletter has not started yet. Your email was not saved.');
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
      <input
        type="email"
        required
        aria-label="Your email address"
        placeholder="you@example.com"
        className="h-10 min-w-0 flex-1 rounded-lg border-0 bg-white/10 px-3 text-base text-white placeholder:text-white/60 focus-visible:outline-marigold sm:text-sm"
      />
      <Button type="submit" variant="accent">
        Subscribe
      </Button>
    </form>
  );
}
