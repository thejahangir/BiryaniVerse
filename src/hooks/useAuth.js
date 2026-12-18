import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

const NOT_SET_UP = 'Login is not set up yet. Please try again later.';

/** Turn Supabase auth errors into short, everyday messages. */
export function friendlyAuthError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (!msg) return 'Something went wrong. Please try again.';
  if (msg.includes('invalid login')) return 'Wrong email or password.';
  if (msg.includes('already registered') || msg.includes('already been registered'))
    return 'This email already has an account. Please log in instead.';
  if (msg.includes('email not confirmed'))
    return 'Please open the link we sent to your email first, then log in.';
  if (msg.includes('password') && (msg.includes('at least') || msg.includes('short')))
    return 'Password must be at least 6 characters.';
  if (msg.includes('same') && msg.includes('password'))
    return 'Please choose a different password from your old one.';
  if (msg.includes('invalid') && msg.includes('email')) return 'Please enter a valid email address.';
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('security purposes'))
    return 'Too many tries. Please wait a minute and try again.';
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'No internet connection. Please check and try again.';
  return error.message;
}

export function displayName(user) {
  if (!user) return '';
  const name = user.user_metadata?.full_name?.trim();
  if (name) return name;
  return (user.email || '').split('@')[0];
}

/**
 * Email + password login backed by Supabase Auth.
 * Every action resolves to { error } where error is a friendly string or null.
 */
export function useAuth() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setReady(true);
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const run = useCallback(async (fn) => {
    if (!supabase) return { error: NOT_SET_UP };
    try {
      const { data, error } = await fn(supabase.auth);
      return { data, error: error ? friendlyAuthError(error) : null };
    } catch (err) {
      return { error: friendlyAuthError(err) };
    }
  }, []);

  const signIn = useCallback(
    (email, password) => run((auth) => auth.signInWithPassword({ email: email.trim(), password })),
    [run]
  );

  const signUp = useCallback(
    async (name, email, password) => {
      const result = await run((auth) =>
        auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
      );
      if (result.error) return result;
      // With email confirmation on, Supabase returns a user but no session.
      // An existing email also comes back with no identities (no error, to avoid leaking accounts).
      const user = result.data?.user;
      if (user && Array.isArray(user.identities) && user.identities.length === 0) {
        return { error: 'This email already has an account. Please log in instead.' };
      }
      return { needsConfirmation: !result.data?.session, error: null };
    },
    [run]
  );

  const sendPasswordReset = useCallback(
    (email) =>
      run((auth) =>
        auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
      ),
    [run]
  );

  const updatePassword = useCallback(
    async (password) => {
      const result = await run((auth) => auth.updateUser({ password }));
      if (!result.error) setRecoveryMode(false);
      return result;
    },
    [run]
  );

  const updateName = useCallback(
    (name) => run((auth) => auth.updateUser({ data: { full_name: name.trim() } })),
    [run]
  );

  const signOut = useCallback(() => run((auth) => auth.signOut()), [run]);

  return {
    user: session?.user || null,
    ready,
    recoveryMode,
    endRecovery: () => setRecoveryMode(false),
    signIn,
    signUp,
    sendPasswordReset,
    updatePassword,
    updateName,
    signOut,
  };
}
