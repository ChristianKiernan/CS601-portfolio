// Calls to the Express API that change data (reads use useFetch). Only used when API_URL is set.
import type { LogEntryInput } from '../../../shared/logValidation.ts';
import type { ApiError, LogEntry, LoginRequest, LoginResponse } from '../../../shared/types.ts';
import { API_URL } from './data';

// A failed API call: the HTTP status (0 = no connection) and any per-field errors
export class ApiRequestError extends Error {
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.fields = fields;
  }
}

const isApiError = (value: unknown): value is ApiError =>
  typeof value === 'object' && value !== null && typeof (value as ApiError).error === 'string';

type RequestOptions = { method: 'POST' | 'PUT' | 'DELETE'; body?: unknown; token?: string };

/**
 * Sends a request to the API.
 * @param {string} path - The API path, e.g. "/api/log".
 * @param {RequestOptions} options - The method, plus an optional JSON body and sign-in token.
 * @returns {Promise<T>} The response body; rejects with ApiRequestError on failure.
 */
async function request<T>(path: string, { method, body, token }: RequestOptions): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000), // a sleeping free host can take a while to wake
    });
  } catch {
    throw new ApiRequestError("Couldn't reach the server. Check your connection and try again.", 0);
  }

  if (response.status === 204) return undefined as T; // DELETE: no body
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = isApiError(data) ? data : { error: `Request failed (${response.status}).` };
    throw new ApiRequestError(error.error, response.status, error.fields);
  }
  return data as T;
}

export const login = (password: string) =>
  request<LoginResponse>('/api/auth/login', { method: 'POST', body: { password } satisfies LoginRequest });

export const createLogEntry = (token: string, entry: LogEntryInput) =>
  request<LogEntry>('/api/log', { method: 'POST', body: entry, token });

export const updateLogEntry = (token: string, id: string, entry: LogEntryInput) =>
  request<LogEntry>(`/api/log/${encodeURIComponent(id)}`, { method: 'PUT', body: entry, token });

export const deleteLogEntry = (token: string, id: string) =>
  request<void>(`/api/log/${encodeURIComponent(id)}`, { method: 'DELETE', token });
