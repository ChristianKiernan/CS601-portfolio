// Sign-in state shared through Context
import { createContext, useContext } from 'react';

export type Session = { token: string; expiresAt: string };

type AuthValue = {
  session: Session | null;
  // Resolves when signed in; throws ApiRequestError (e.g. 401 wrong password)
  signIn: (password: string) => Promise<void>;
  signOut: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
