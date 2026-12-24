'use client';

import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Textarea } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage } from '@/lib/api';
import type { Order } from '@/lib/api-types';
import { cn } from '@/lib/utils';

export function ReviewDialog({ order, onClose, onSaved }: { order: Order; onClose: () => void; onSaved: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = rating === 0 ? 'Choose 1 to 5 stars' : comment.trim().length < 5 ? 'Write at least 5 characters' : '';
    setError(problem);
    if (problem) return;

    setIsBusy(true);
    try {
      await apiSend('POST', '/reviews', { orderId: order._id, rating, comment: comment.trim() });
      toast.success('Thank you for your review');
      onSaved();
      onClose();
    } catch (failure) {
      toast.error(errorMessage(failure));
      setIsBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => !isBusy && onClose()} title="Leave a review" description={`How was buying "${order.listing.title}"? You can review each order once.`}>
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Your rating</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="cursor-pointer rounded-md p-1 has-focus-visible:outline-2 has-focus-visible:outline-primary">
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                <Star aria-hidden className={cn('size-8', value <= rating ? 'fill-marigold text-marigold' : 'text-ink/25')} />
                <span className="sr-only">{value} out of 5</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field id="comment" label="Your comment" error={error}>
          <Textarea id="comment" maxLength={500} value={comment} placeholder="Was the product as described? Did it arrive on time?" onChange={(event) => setComment(event.target.value)} />
        </Field>
        <Button type="submit" className="w-full" disabled={isBusy}>
          {isBusy ? <Spinner /> : null} Post review
        </Button>
      </form>
    </Dialog>
  );
}
