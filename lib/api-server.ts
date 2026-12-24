import 'server-only';

import { API_URL, ApiError, readBody, type Paginated } from './api-shared';

const load = async <T>(path: string): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new ApiError(503, 'The marketplace could not be reached. Please try again.', 'SERVICE_UNAVAILABLE');
  }
  return readBody<T>(response);
};

/** Public data for server components. Nothing here needs a login. */
export const publicData = async <T>(path: string): Promise<T> => (await load<{ data: T }>(path)).data;
export const publicPage = <T>(path: string): Promise<Paginated<T>> => load<Paginated<T>>(path);
