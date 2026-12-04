// Generic data-fetching hook: useFetch<Project[]>(url) results in loading | error | success, plus reload().
import { useEffect, useState } from 'react';

// A discriminated union: check status before reading data or error
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T };

/**
 * Fetches JSON from a URL and checks its shape.
 * @param {string} url - The address to fetch.
 * @param {(value: unknown) => value is T} isValid - A type guard that checks the data's shape.
 * @returns {FetchState<T> & { reload: () => void }} The current state, and a function that fetches again.
 */
export function useFetch<T>(url: string, isValid: (value: unknown) => value is T) {
  const [state, setState] = useState<FetchState<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0); // bumped by reload()

  useEffect(() => {
    let active = true; // ignore results that arrive after the component moved on

    // A reload keeps the current data on screen until the fresh copy arrives
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data: unknown) => {
        if (!isValid(data)) throw new Error('Unexpected response format');
        if (active) setState({ status: 'success', data });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) });
      });

    return () => {
      active = false;
    };
  }, [url, isValid, version]);

  return { ...state, reload: () => setVersion((v) => v + 1) };
}
