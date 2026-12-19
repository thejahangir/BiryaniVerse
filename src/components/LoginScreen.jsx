import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChefHat,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  NotebookPen,
  ShoppingBasket,
  User,
  X,
} from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { isAuthConfigured } from '../services/supabase';

const BENEFITS = [
  { icon: Bookmark, text: 'Save videos to watch later' },
  { icon: ChefHat, text: 'Keep a record of biryanis you have cooked' },
  { icon: NotebookPen, text: 'Write your own notes and ratings' },
  { icon: ShoppingBasket, text: 'Your shopping list on any phone' },
];

const TITLES = {
  login: 'Welcome back',
  signup: 'Create your account',
  forgot: 'Forgot password?',
  'sent-confirm': 'Check your email',
  'sent-reset': 'Check your email',
  'new-password': 'Set a new password',
};

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), a[href]';

function Field({ icon: Icon, label, trailing, ...inputProps }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-taupe-700 dark:text-taupe-200 mb-1.5">{label}</span>
      <span className="relative flex items-center">
        <Icon className="absolute left-3.5 w-4 h-4 text-taupe-500 dark:text-taupe-300 pointer-events-none" aria-hidden="true" />
        <input
          {...inputProps}
          className={`w-full h-12 pl-10 ${trailing ? 'pr-12' : 'pr-4'} rounded-xl bg-white dark:bg-charcoal border border-sand dark:border-umber-light text-[15px] text-charcoal dark:text-cream placeholder:text-taupe-450 dark:placeholder:text-taupe-400 focus:outline-none focus:ring-2 focus:ring-saffron/50 focus:border-saffron transition-colors`}
        />
        {trailing}
      </span>
    </label>
  );
}

/**
 * Full-screen login / sign-up. `reason` explains why it opened ("Log in to save this video").
 * `auth` is the object returned by useAuth().
 */
export default function LoginScreen({ isOpen, initialMode = 'login', reason, auth, onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError('');
    setPassword('');
    setShowPassword(false);
  }, [isOpen, initialMode]);

  // Sits above other dialogs (even the video player), so it owns Escape and Tab
  // in the capture phase before their handlers see them.
  useEffect(() => {
    if (!isOpen) return undefined;
    const panel = panelRef.current;
    const opener = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      const first = panel?.querySelector('input:not([disabled])') || panel?.querySelector(FOCUSABLE);
      first?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      e.stopPropagation();
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Refocus the first field whenever the form changes.
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => panelRef.current?.querySelector('input:not([disabled])')?.focus(), 20);
    return () => clearTimeout(t);
  }, [mode, isOpen]);

  if (!isOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setPassword('');
  };

  const validate = () => {
    if (mode === 'signup' && !name.trim()) return 'Please enter your name.';
    if (mode !== 'new-password' && !/^\S+@\S+\.\S+$/.test(email.trim()))
      return 'Please enter a valid email address.';
    if ((mode === 'login' || mode === 'signup' || mode === 'new-password') && password.length < 6)
      return 'Password must be at least 6 characters.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    let result;
    if (mode === 'login') {
      result = await auth.signIn(email, password);
      if (!result.error) onSuccess?.();
    } else if (mode === 'signup') {
      result = await auth.signUp(name, email, password);
      if (!result.error) {
        if (result.needsConfirmation) setMode('sent-confirm');
        else onSuccess?.();
      }
    } else if (mode === 'forgot') {
      result = await auth.sendPasswordReset(email);
      if (!result.error) setMode('sent-reset');
    } else if (mode === 'new-password') {
      result = await auth.updatePassword(password);
      if (!result.error) onSuccess?.();
    }
    setBusy(false);
    if (result?.error) setError(result.error);
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((s) => !s)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      className="absolute right-1.5 p-2.5 rounded-lg text-taupe-500 dark:text-taupe-300 hover:text-charcoal dark:hover:text-cream cursor-pointer"
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );

  const isSentScreen = mode === 'sent-confirm' || mode === 'sent-reset';
  const submitLabel = {
    login: 'Log in',
    signup: 'Create account',
    forgot: 'Send reset link',
    'new-password': 'Save new password',
  }[mode];

  return (
    <div className="fixed inset-0 z-[90] flex items-stretch sm:items-center justify-center sm:p-4">
      <div className="fixed inset-0 bg-espresso/75 backdrop-blur-sm" onClick={onClose} />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="relative z-10 w-full sm:max-w-3xl sm:rounded-3xl overflow-hidden bg-cream dark:bg-espresso shadow-2xl flex flex-col sm:flex-row sm:max-h-[min(640px,calc(100dvh-2rem))]"
      >
        {/* Brand side (desktop) */}
        <div className="hidden sm:flex sm:w-[42%] flex-col justify-between p-8 bg-gradient-to-br from-saffron to-saffron-hover text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-white/10"
          />
          <div aria-hidden="true" className="absolute -left-10 top-24 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <span className="inline-flex bg-cream rounded-xl px-3 py-1.5">
              <img src={bvLogo} alt="BiryaniVerse" className="h-8 w-auto" />
            </span>
            <h2 className="font-serif text-2xl font-bold leading-snug mt-6">
              Your biryani kitchen, saved in one place
            </h2>
          </div>
          <ul className="relative space-y-3.5 mt-8">
            {BENEFITS.map((b) => (
              <li key={b.text} className="flex items-center gap-3 text-sm font-semibold">
                <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <b.icon className="w-4 h-4" aria-hidden="true" />
                </span>
                {b.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Form side */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-6">
            {mode === 'forgot' || isSentScreen ? (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 -ml-2 px-2 py-2 rounded-lg text-sm font-semibold text-taupe-700 dark:text-taupe-200 hover:text-saffron cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to log in
              </button>
            ) : (
              <img src={bvLogo} alt="BiryaniVerse" className="h-7 w-auto sm:hidden dark:bg-cream dark:rounded-lg dark:px-2 dark:py-0.5" />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="ml-auto p-2.5 -mr-2 rounded-full text-charcoal dark:text-cream hover:bg-sand/60 dark:hover:bg-charcoal cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 px-5 sm:px-8 pb-8 pt-3 sm:pt-4 max-w-md w-full mx-auto sm:mx-0">
            {reason && (mode === 'login' || mode === 'signup') && (
              <p className="mb-4 px-3.5 py-2.5 rounded-xl bg-saffron/12 text-saffron-ink dark:text-saffron text-sm font-semibold">
                {reason}
              </p>
            )}

            <h1 id="login-title" className="font-serif text-[26px] font-bold text-charcoal dark:text-cream">
              {TITLES[mode]}
            </h1>

            {isSentScreen ? (
              <div className="mt-5 space-y-5">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-leaf/10 border border-leaf/30">
                  <CheckCircle2 className="w-6 h-6 text-leaf dark:text-leaf-light shrink-0" aria-hidden="true" />
                  <p className="text-[15px] text-charcoal dark:text-cream leading-relaxed">
                    {mode === 'sent-confirm' ? (
                      <>
                        We sent a link to <strong>{email.trim()}</strong>. Open it to confirm your email,
                        then come back here and log in.
                      </>
                    ) : (
                      <>
                        If <strong>{email.trim()}</strong> has an account, we sent it a link to set a new
                        password.
                      </>
                    )}
                  </p>
                </div>
                <p className="text-sm text-taupe-600 dark:text-taupe-300">
                  Can't find it? Look in your Spam or Promotions folder.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full h-12 rounded-xl text-[15px] font-bold bg-saffron text-white hover:bg-saffron-hover transition-colors cursor-pointer"
                >
                  Go to log in
                </button>
              </div>
            ) : !isAuthConfigured ? (
              <p className="mt-5 p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber text-[15px] text-charcoal dark:text-cream">
                Login is not set up on this site yet. Please try again later.
              </p>
            ) : (
              <>
                <p className="mt-1.5 text-sm text-taupe-600 dark:text-taupe-300">
                  {mode === 'login' && 'Log in to see your saved videos and cooking on any phone.'}
                  {mode === 'signup' && 'It is free. Your saved videos and notes stay with your account.'}
                  {mode === 'forgot' && 'Enter your email and we will send you a link to set a new password.'}
                  {mode === 'new-password' && 'Choose a new password for your account.'}
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  {mode === 'signup' && (
                    <Field
                      icon={User}
                      label="Your name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="e.g. Ayesha"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  )}
                  {mode !== 'new-password' && (
                    <Field
                      icon={Mail}
                      label="Email"
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  )}
                  {mode !== 'forgot' && (
                    <div>
                      <Field
                        icon={Lock}
                        label={mode === 'new-password' ? 'New password' : 'Password'}
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        placeholder={mode === 'login' ? 'Your password' : 'At least 6 characters'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        trailing={passwordToggle}
                      />
                      {mode === 'login' && (
                        <div className="flex justify-end mt-1.5">
                          <button
                            type="button"
                            onClick={() => switchMode('forgot')}
                            className="text-sm font-semibold text-saffron-ink dark:text-saffron hover:underline py-1 cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm font-semibold">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-12 rounded-xl text-[15px] font-bold bg-saffron text-white hover:bg-saffron-hover disabled:opacity-70 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {busy ? 'Please wait…' : submitLabel}
                  </button>
                </form>

                {(mode === 'login' || mode === 'signup') && (
                  <p className="mt-6 text-center text-sm text-taupe-700 dark:text-taupe-200">
                    {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
                    <button
                      type="button"
                      onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                      className="font-bold text-saffron-ink dark:text-saffron hover:underline cursor-pointer"
                    >
                      {mode === 'login' ? 'Create an account' : 'Log in'}
                    </button>
                  </p>
                )}
              </>
            )}

            {/* Benefits (phones) */}
            {(mode === 'login' || mode === 'signup') && isAuthConfigured && (
              <ul className="sm:hidden mt-8 space-y-2.5 border-t border-sand dark:border-umber pt-5">
                {BENEFITS.map((b) => (
                  <li key={b.text} className="flex items-center gap-2.5 text-sm text-taupe-700 dark:text-taupe-200">
                    <b.icon className="w-4 h-4 text-saffron shrink-0" aria-hidden="true" />
                    {b.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
