/*
 * Holds the sign-in session for the whole app. The token is kept in sessionStorage,
 * so a reload keeps you signed in but closing the tab signs you out, and it's
 * dropped automatically when it expires (the server rejects it after that anyway).
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiRequestError, api } from '../api';
import { AuthContext, type Session } from './context';

const STORAGE_KEY = 'log-editor-session';

function loadSession(): Session | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Session> | null;
    if (typeof saved?.token === 'string' && typeof saved.expiresAt === 'string' && Date.parse(saved.expiresAt) > Date.now()) {
      return { token: saved.token, expiresAt: saved.expiresAt };
    }
  } catch {
    // storage blocked or bad JSON: start signed out
  }
  return null;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  // Save (or clear) the session, and sign out when the token expires
  useEffect(() => {
    try {
      if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage blocked: the session lasts until reload
    }
    if (!session) return;
    const timer = setTimeout(() => setSession(null), Date.parse(session.expiresAt) - Date.now());
    return () => clearTimeout(timer);
  }, [session]);

  const signIn = useCallback(async (password: string) => {
    if (!api) throw new ApiRequestError('Editing needs the API, and VITE_API_URL is not set.', 0);
    setSession(await api.login(password));
  }, []);

  const signOut = useCallback(() => setSession(null), []);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);
  return <AuthContext value={value}>{children}</AuthContext>;
}
