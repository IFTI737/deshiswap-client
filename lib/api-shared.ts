export const API_URL = `${(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000').replace(/\/+$/, '')}/api/v1`;

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
  summary?: Record<string, number>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Reads the API's JSON answer, or throws an ApiError with its message. */
export const readBody = async <T>(response: Response): Promise<T> => {
  const body = (await response.json().catch(() => null)) as { success?: boolean; message?: string; error?: { code?: string } } | null;
  if (!response.ok || !body?.success) {
    throw new ApiError(response.status, body?.message ?? 'The server did not answer correctly. Please try again.', body?.error?.code);
  }
  return body as T;
};
