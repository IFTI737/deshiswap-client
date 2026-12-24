'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiRequest, errorMessage } from './api';

/** Loads one thing from the API for a signed-in user, with loading, error and reload. */
export function useApi<T>(path: string) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<{ path: string; data?: T; error?: string } | null>(null);

  useEffect(() => {
    let isActive = true;
    apiRequest<T>(path)
      .then((data) => isActive && setResult({ path, data }))
      .catch((error: unknown) => isActive && setResult({ path, error: errorMessage(error) }));
    return () => {
      isActive = false;
    };
  }, [path, reloadKey]);

  const current = result?.path === path ? result : null;
  return {
    data: current?.data,
    error: current?.error,
    isLoading: !current,
    /** Keeps the old data on screen while the new data loads. */
    reload: useCallback(() => setReloadKey((value) => value + 1), []),
  };
}
