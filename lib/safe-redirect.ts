/** Only paths inside this website are allowed, so a login link can never lead somewhere else. */
export const safeRedirect = (value: string | null | undefined, fallback = '/dashboard'): string =>
  value && /^\/(?![/\\])/.test(value) ? value : fallback;
