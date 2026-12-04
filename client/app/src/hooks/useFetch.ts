/*
 * Generic data-fetching hook: useFetch<Project[]>(url) results in loading | error | success.
 * Responses are cached per URL for the visit.
 * After a change (e.g. a new log entry), invalidate(url) refetches it everywhere it's shown.
 */
import { useEffect, useRef, useState } from 'react';

// A discriminated union: check status before reading data or error
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T };

const cache = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<() => void>>(); // hooks currently showing each URL

function load(url: string): Promise<unknown> {
  let request = cache.get(url);
  if (!request) {
    request = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      return response.json() as Promise<unknown>;
    });
    request.catch(() => cache.delete(url)); // a failed request can be retried on the next visit
    cache.set(url, request);
  }
  return request;
}

// Drops the cached response for `url` and tells every hook showing it to fetch again
export function invalidate(url: string) {
  cache.delete(url);
  listeners.get(url)?.forEach((refetch) => refetch());
}

/**
 * Fetches JSON from a URL, using the cache when it can.
 * @param {string} url - The address to fetch.
 * @param {(value: unknown) => value is T} [isValid] - A type guard that checks the data's shape; without it the data is trusted to be T.
 * @returns {FetchState<T>} The loading, error or success state.
 */
export function useFetch<T>(url: string, isValid?: (value: unknown) => value is T): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0); // bumped by invalidate()
  const shownUrl = useRef<string | null>(null);

  // Listen for invalidate(url)
  useEffect(() => {
    const refetch = () => setVersion((v) => v + 1);
    const set = listeners.get(url) ?? new Set();
    listeners.set(url, set);
    set.add(refetch);
    return () => {
      set.delete(refetch);
    };
  }, [url]);

  useEffect(() => {
    let active = true; // ignore results that arrive after the component moved on

    /*
     * A new URL shows "loading"; a refetch of the same URL keeps the current data
     * on screen until the fresh copy arrives (no flash of "Loading…").
     */
    if (shownUrl.current !== url) setState({ status: 'loading' });
    shownUrl.current = url;

    load(url)
      .then((data) => {
        if (isValid && !isValid(data)) throw new Error('Unexpected response format');
        if (active) setState({ status: 'success', data: data as T });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) });
      });

    return () => {
      active = false;
    };
  }, [url, isValid, version]);

  return state;
}
