'use client';

import { authClient } from './auth-client';
import { API_URL, ApiError, readBody, type Paginated } from './api-shared';

export { ApiError, type Paginated } from './api-shared';

let cachedToken: { value: string; expiresAt: number } | null = null;

/** The JWT lives only in memory. It is reused until one minute before it expires. */
const getToken = async (): Promise<string> => {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.value;
  }
  const { data } = await authClient.token();
  if (!data?.token) {
    cachedToken = null;
    throw new ApiError(401, 'Your session has expired. Please sign in again.', 'AUTH_UNAUTHORIZED');
  }
  const payload = JSON.parse(atob(data.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { exp: number };
  cachedToken = { value: data.token, expiresAt: payload.exp * 1000 };
  return cachedToken.value;
};

/** Call on sign in and sign out, so one account never uses the token of another. */
export const forgetToken = (): void => {
  cachedToken = null;
};

const send = async (path: string, init: RequestInit = {}): Promise<Response> => {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${await getToken()}`);
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');

  try {
    return await fetch(`${API_URL}${path}`, { ...init, headers, cache: 'no-store' });
  } catch {
    throw new ApiError(503, 'We could not reach the server. Check your connection and try again.', 'SERVICE_UNAVAILABLE');
  }
};

/** Request for signed-in users. Returns the "data" part of the answer. */
export const apiRequest = async <T>(path: string, init?: RequestInit): Promise<T> =>
  (await readBody<{ data: T }>(await send(path, init))).data;

/** Shorthand for sending JSON. */
export const apiSend = <T = null>(method: 'POST' | 'PATCH' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> =>
  apiRequest<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });

export const apiPaginated = async <T>(path: string): Promise<Paginated<T>> => readBody<Paginated<T>>(await send(path));

/** Lists that every visitor can read, so no login is needed. */
export const publicPaginated = async <T>(path: string): Promise<Paginated<T>> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  } catch {
    throw new ApiError(503, 'We could not reach the server. Check your connection and try again.', 'SERVICE_UNAVAILABLE');
  }
  return readBody<Paginated<T>>(response);
};

export const apiFile = async (path: string): Promise<Blob> => {
  const response = await send(path);
  if (!response.ok) await readBody(response);
  return response.blob();
};

export const uploadImage = async (file: File): Promise<string> => {
  const form = new FormData();
  form.set('file', file);
  return (await apiRequest<{ url: string }>('/uploads/images', { method: 'POST', body: form })).url;
};

/** Text that is safe to show in a toast. */
export const errorMessage = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
