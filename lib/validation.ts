import type { Dispatch, FormEvent, SetStateAction } from 'react';
/** Form rules shared by the pages and the auth server. The Express API checks everything again. */

export const PASSWORD_RULE = 'Use 6 or more characters with an upper case and a lower case letter';

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export const nameError = (value: unknown) => {
  const { length } = text(value);
  return length < 2 || length > 60 ? 'Name must be 2 to 60 characters' : '';
};

export const emailError = (value: unknown) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(value)) ? '' : 'Enter a valid email address';

export const passwordError = (value: unknown) =>
  typeof value === 'string' && /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/.test(value) ? '' : PASSWORD_RULE;

export const businessNameError = (value: unknown) => {
  const { length } = text(value);
  return length < 2 || length > 80 ? 'Business name must be 2 to 80 characters' : '';
};

export const businessDescriptionError = (value: unknown) => {
  const { length } = text(value);
  return length < 20 || length > 500 ? 'Describe your business in 20 to 500 characters' : '';
};

export const phoneError = (value: unknown) =>
  /^(?:\+?88)?01[3-9]\d{8}$/.test(text(value)) ? '' : 'Enter a mobile number like 01712345678';

/** Returns the first problem in a sign-up request, or an empty string. */
export const registrationError = (body: Record<string, unknown>): string => {
  const accountType = body.accountType ?? 'buy';
  if (accountType !== 'buy' && accountType !== 'sell') return 'Choose whether you want to buy or sell';
  return (
    nameError(body.name) ||
    emailError(body.email) ||
    passwordError(body.password) ||
    (accountType === 'sell'
      ? businessNameError(body.businessName) || businessDescriptionError(body.businessDescription)
      : '')
  );
};

/** Put on a <form>: when someone edits a field, its old error message goes away. */
export const clearErrorOnEdit =
  <T extends object>(setErrors: Dispatch<SetStateAction<T>>) =>
  (event: FormEvent<HTMLFormElement>) => {
    const { id } = event.target as HTMLInputElement;
    setErrors((current) => (id in current ? { ...current, [id]: undefined } : current));
  };
