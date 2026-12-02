/*
 * Talks to the Express API for everything that changes data (reads use useFetch).
 * One class wraps fetch so every call gets the same headers, timeout and error handling.
 */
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

type RequestOptions = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown; token?: string };

class ApiClient {
  readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * Sends a request to the API.
   * @param {string} path - The API path, e.g. "/api/log".
   * @param {RequestOptions} options - The method, a JSON body and the sign-in token, all optional.
   * @returns {Promise<T>} The response body; rejects with ApiRequestError on failure.
   */
  private async request<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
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

  login(password: string) {
    return this.request<LoginResponse>('/api/auth/login', { method: 'POST', body: { password } satisfies LoginRequest });
  }

  createLogEntry(token: string, entry: LogEntryInput) {
    return this.request<LogEntry>('/api/log', { method: 'POST', body: entry, token });
  }

  updateLogEntry(token: string, id: string, entry: LogEntryInput) {
    return this.request<LogEntry>(`/api/log/${encodeURIComponent(id)}`, { method: 'PUT', body: entry, token });
  }

  deleteLogEntry(token: string, id: string) {
    return this.request<void>(`/api/log/${encodeURIComponent(id)}`, { method: 'DELETE', token });
  }
}

// null when VITE_API_URL isn't set (the site then reads static JSON and can't be edited)
export const api = API_URL ? new ApiClient(API_URL) : null;
