'use client';

import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { clearErrorOnEdit } from '@/lib/validation';

/** Opens the visitor's own email app with the message filled in, so nothing is lost or faked. */
export function ContactForm({ email }: { email: string }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ subject?: string; message?: string }>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      subject: subject.trim().length < 3 ? 'Write a short subject' : '',
      message: message.trim().length < 10 ? 'Write at least 10 characters' : '',
    };
    setErrors(found);
    if (found.subject || found.message) return;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(message.trim())}`;
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="space-y-4">
      <Field id="subject" label="Subject" error={errors.subject}>
        <Input id="subject" maxLength={100} value={subject} aria-invalid={Boolean(errors.subject)} onChange={(event) => setSubject(event.target.value)} />
      </Field>
      <Field id="message" label="Message" hint="Add your order number if it is about an order." error={errors.message}>
        <Textarea
          id="message"
          maxLength={1500}
          value={message}
          aria-invalid={Boolean(errors.message)}
          onChange={(event) => setMessage(event.target.value)}
          className="min-h-40"
        />
      </Field>
      <Button type="submit" size="lg">
        <Mail /> Open in your email app
      </Button>
    </form>
  );
}
