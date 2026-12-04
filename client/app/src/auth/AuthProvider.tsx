/*
 * Holds the sign-in session for the whole app. The token is kept in sessionStorage, so a
 * reload keeps you signed in but closing the tab signs you out. An expired token is
 * dropped on load; the server rejects it anyway, and LearningLog signs out on a 401.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { login } from '../api';
import { AuthContext, type Session } from './context';

const STORAGE_KEY = 'log-editor-session';

function loadSession(): Session | null {
  const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null;
  return saved && Date.parse(saved.expiresAt) > Date.now() ? saved : null;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession);

  // Save (or clear) the session
  useEffect(() => {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEY);
  }, [session]);

  const value = {
    session,
    signIn: async (password: string) => setSession(await login(password)),
    signOut: () => setSession(null),
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
