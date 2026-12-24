'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { errorMessage, type Paginated } from './api';

/**
 * Page, search and filters, all kept in the URL, so a refresh or a shared link shows the
 * same list. Components using it must be inside a <Suspense> boundary.
 */
export function useListQuery() {
  const params = useSearchParams();
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  /** Changing anything other than the page goes back to page 1. */
  const update = useCallback((changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    if (!('page' in changes)) next.delete('page');
    for (const [name, value] of Object.entries(changes)) {
      if (value && !(name === 'page' && value === '1')) next.set(name, value);
      else next.delete(name);
    }
    const query = next.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, []);

  return { page, get: (name: string) => params.get(name) ?? '', update };
}

/** A text box whose value goes to the URL after a short pause. */
export function useDebouncedInput(value: string, apply: (value: string) => void) {
  const [input, setInput] = useState(value);
  const [applied, setApplied] = useState(value);

  // The URL changed somewhere else (filters cleared, back button): show what it says.
  if (applied !== value) {
    setApplied(value);
    if (input.trim() !== value) setInput(value);
  }

  useEffect(() => {
    if (input.trim() === value) return;
    const timer = setTimeout(() => apply(input.trim()), 350);
    return () => clearTimeout(timer);
  }, [input, value, apply]);

  return [input, setInput] as const;
}

type Result<T> = { key: string; response?: Paginated<T>; error?: string };

/** Loads one page of a list from the API. Empty filters are left out. */
export function usePaginatedList<T>(
  load: (path: string) => Promise<Paginated<T>>,
  endpoint: string,
  filters: Record<string, string>
) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  const path = `${endpoint}${endpoint.includes('?') ? '&' : '?'}${query}`;
  const key = `${path}#${reloadKey}`;

  useEffect(() => {
    let isActive = true;
    load(path)
      .then((response) => isActive && setResult({ key, response }))
      .catch((error: unknown) => isActive && setResult({ key, error: errorMessage(error) }));
    return () => {
      isActive = false;
    };
  }, [load, path, key]);

  const current = result?.key === key ? result : null;
  return {
    response: current?.response,
    error: current?.error,
    isLoading: !current,
    reload: useCallback(() => setReloadKey((value) => value + 1), []),
  };
}
