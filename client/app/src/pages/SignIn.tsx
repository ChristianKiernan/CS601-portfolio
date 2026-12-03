/*
 * /app/login (the "Admin" nav link): sign in to edit the learning log.
 * An uncontrolled form: the browser keeps the password field's value, and the
 * component reads it once, on submit, through a ref (no state per keystroke).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiRequestError, api } from '../api';
import { useAuth } from '../auth/context';
import PageHero from '../components/PageHero';

export default function SignIn() {
  const { session, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Keep this page out of search results
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = passwordRef.current?.value ?? '';
    if (!password) {
      setError('Enter your password.');
      passwordRef.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signIn(password);
      navigate('/app/log');
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Something went wrong. Please try again.');
      passwordRef.current?.select();
      passwordRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  let content;
  if (!api) {
    content = <p>Editing needs the API, and this build has no <code>VITE_API_URL</code>.</p>;
  } else if (session) {
    content = (
      <>
        <p>You're signed in.</p>
        <div className="form-actions">
          <Link className="button" to="/app/log">Go to the learning log</Link>
          <button type="button" className="button button-secondary" onClick={signOut}>Sign out</button>
        </div>
      </>
    );
  } else {
    content = (
      <form className="signin-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="signin-password">Password</label>
          <input
            ref={passwordRef}
            type="password"
            id="signin-password"
            name="password"
            autoComplete="current-password"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'signin-error' : undefined}
          />
          {error && <p className="field-error" id="signin-error" role="alert">{error}</p>}
        </div>
        <button type="submit" className="button button-block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    );
  }

  return (
    <>
      <PageHero eyebrow="Admin" title="Sign in">
        For editing the learning log.
      </PageHero>
      <div className="container app-page">
        <div className="card card-static signin-card">{content}</div>
      </div>
    </>
  );
}
