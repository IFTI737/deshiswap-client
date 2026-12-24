'use client';

import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage } from '@/lib/api';
import type { UserProfile } from '@/lib/api-types';
import { useApi } from '@/lib/use-api';
import { clearErrorOnEdit, nameError, phoneError } from '@/lib/validation';

const EMPTY = { name: '', phone: '', address: '', city: '', note: '' };
type Values = typeof EMPTY;

const validate = (values: Values): Partial<Values> => ({
  name: nameError(values.name),
  phone: phoneError(values.phone),
  address: values.address.trim().length < 5 ? 'Enter the full address' : '',
  city: values.city.trim().length < 2 ? 'Enter the city' : '',
});

/** Opens Stripe's payment page for an order. Also used by "Pay now" on the order pages. */
export const payForOrder = async (orderId: string): Promise<void> => {
  const { url } = await apiSend<{ url: string }>('POST', '/payments/checkout-sessions', { orderId });
  window.location.assign(url);
};

function ShippingForm({ listingId, profile }: { listingId: string; profile?: UserProfile }) {
  const [values, setValues] = useState<Values>({
    ...EMPTY,
    name: profile?.name ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
  });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [isBusy, setIsBusy] = useState(false);

  const control = (name: keyof Values) => ({
    id: name,
    value: values[name],
    'aria-invalid': Boolean(errors[name]),
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setIsBusy(true);
    try {
      // Only the product id is sent. The server reads the price from the database.
      const shippingAddress = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
      const order = await apiSend<{ _id: string }>('POST', '/orders', { listingId, shippingAddress });
      await payForOrder(order._id);
    } catch (error) {
      toast.error(errorMessage(error));
      setIsBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Receiver name" error={errors.name}>
          <Input {...control('name')} autoComplete="name" />
        </Field>
        <Field id="phone" label="Mobile number" error={errors.phone}>
          <Input {...control('phone')} type="tel" autoComplete="tel" placeholder="01712345678" />
        </Field>
      </div>
      <Field id="address" label="Address" error={errors.address}>
        <Input {...control('address')} autoComplete="street-address" placeholder="House, road and area" maxLength={200} />
      </Field>
      <Field id="city" label="City or district" error={errors.city}>
        <Input {...control('city')} autoComplete="address-level2" maxLength={60} />
      </Field>
      <Field id="note" label="Note for the seller (optional)">
        <Textarea {...control('note')} maxLength={200} className="min-h-20" />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {isBusy ? <Spinner /> : <Lock />} {isBusy ? 'Opening secure payment' : 'Continue to payment'}
      </Button>
      <p className="text-center text-sm text-muted">You will pay on Stripe. We never see your card number.</p>
    </form>
  );
}

export function CheckoutForm({ listingId }: { listingId: string }) {
  // The saved profile fills in the form. If it cannot be loaded the buyer just types.
  const { data, isLoading } = useApi<UserProfile>('/users/me');
  if (isLoading) return <Skeleton className="h-96 rounded-card" />;
  return <ShippingForm listingId={listingId} profile={data} />;
}
