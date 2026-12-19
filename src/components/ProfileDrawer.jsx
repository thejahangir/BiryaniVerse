import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  Check,
  ChevronRight,
  Cloud,
  CloudOff,
  Download,
  History,
  Loader2,
  LogOut,
  Moon,
  NotebookPen,
  Pencil,
  ShoppingBasket,
  Sun,
  X,
} from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import { useMotionState } from './Presence';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';

const SYNC_TEXT = {
  loading: { icon: Loader2, text: 'Loading your saved things…', spin: true },
  saving: { icon: Loader2, text: 'Saving to your account…', spin: true },
  saved: { icon: Cloud, text: 'Everything is saved to your account' },
  offline: { icon: CloudOff, text: 'No internet. Changes will save when you are back online.' },
  problem: { icon: CloudOff, text: 'Your account can’t save right now. Your things are safe on this phone, and we will keep trying.' },
};

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?';
}

function Row({ icon: Icon, tone = 'saffron', label, detail, count, onClick }) {
  const tones = {
    saffron: 'bg-saffron/15 text-saffron-ink dark:text-saffron',
    leaf: 'bg-leaf/15 text-leaf dark:text-leaf-light',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-sand/40 dark:hover:bg-umber/40 transition-colors cursor-pointer"
    >
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-charcoal dark:text-cream">{label}</span>
        {detail && <span className="block text-sm text-taupe-600 dark:text-taupe-300 leading-snug">{detail}</span>}
      </span>
      {count !== undefined && (
        <span className="min-w-[28px] h-7 px-2 rounded-full bg-cream dark:bg-espresso border border-sand dark:border-umber text-sm font-bold text-charcoal dark:text-cream flex items-center justify-center tabular-nums">
          {count}
        </span>
      )}
      <ChevronRight className="w-4 h-4 text-taupe-450 dark:text-taupe-300 shrink-0" aria-hidden="true" />
    </button>
  );
}

export default function ProfileDrawer({
  isOpen,
  onClose,
  user,
  name,
  syncState,
  level,
  counts,
  onOpenSaved,
  onOpenCooking,
  onOpenShopping,
  onOpenNotes,
  darkMode,
  onToggleDarkMode,
  recentSearchCount = 0,
  onClearSearches,
  canInstallApp = false,
  onInstallApp,
  onUpdateName,
  onSignOut,
}) {
  const dialogRef = useRef(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(name);
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState('');
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const motion = useMotionState();
  useScrollLock(isOpen);
  useDialog({ isOpen, onClose, containerRef: dialogRef, closeOnEscape: true });
  useSwipeToClose({ isOpen, onClose, panelRef: dialogRef, direction: 'right' });

  useEffect(() => {
    if (!isOpen) return undefined;
    setEditingName(false);
    setConfirmSignOut(false);
    setNameError('');
  }, [isOpen]);

  if (!isOpen || !user) return null;

  const sync = SYNC_TEXT[syncState];
  const go = (fn) => () => {
    onClose();
    fn();
  };

  const saveName = async (e) => {
    e.preventDefault();
    if (!nameDraft.trim()) {
      setNameError('Please enter your name.');
      return;
    }
    setNameBusy(true);
    const { error } = await onUpdateName(nameDraft);
    setNameBusy(false);
    if (error) setNameError(error);
    else setEditingName(false);
  };

  return (
    <div data-motion={motion} className="fixed inset-0 z-50 flex justify-end">
      <div className="anim-backdrop fixed inset-0 bg-espresso/55" onClick={onClose} />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="My profile"
        className="anim-drawer relative z-10 w-full max-w-md bg-cream dark:bg-espresso border-l border-sand dark:border-umber h-full flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sand dark:border-umber">
          <h2 className="text-xl font-bold text-charcoal dark:text-cream">My profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close my profile"
            className="p-2 rounded-full hover:bg-sand/60 dark:hover:bg-charcoal text-charcoal dark:text-cream cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Who am I */}
          <section className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
            <div className="flex items-center gap-3.5">
              <span className="w-14 h-14 rounded-full bg-saffron text-white text-xl font-bold flex items-center justify-center shrink-0">
                {initials(name)}
              </span>
              <div className="flex-1 min-w-0">
                {editingName ? (
                  <form onSubmit={saveName} className="flex items-center gap-1.5">
                    <input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      aria-label="Your name"
                      autoComplete="name"
                      autoFocus
                      className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-cream dark:bg-espresso border border-sand dark:border-umber-light text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-saffron/50"
                    />
                    <button
                      type="submit"
                      disabled={nameBusy}
                      aria-label="Save name"
                      className="w-10 h-10 rounded-lg bg-saffron text-white flex items-center justify-center cursor-pointer disabled:opacity-70"
                    >
                      {nameBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <p className="text-lg font-bold text-charcoal dark:text-cream truncate">{name}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(name);
                        setNameError('');
                        setEditingName(true);
                      }}
                      aria-label="Change name"
                      className="p-1.5 rounded-lg text-taupe-500 dark:text-taupe-300 hover:text-saffron cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <p className="text-sm text-taupe-600 dark:text-taupe-300 truncate">{user.email}</p>
                {level && (
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-leaf dark:text-leaf-light">
                    <Award className="w-3.5 h-3.5" aria-hidden="true" /> {level}
                  </p>
                )}
              </div>
            </div>
            {nameError && <p className="mt-2 text-sm font-semibold text-red-700 dark:text-red-300">{nameError}</p>}
            {sync && (
              <p className="mt-3 pt-3 border-t border-sand dark:border-umber flex items-center gap-2 text-sm text-taupe-600 dark:text-taupe-300">
                <sync.icon className={`w-3.5 h-3.5 shrink-0 ${sync.spin ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span role="status">{sync.text}</span>
              </p>
            )}
          </section>

          {/* My things */}
          <section>
            <h3 className="px-1 mb-2 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300">
              My things
            </h3>
            <div className="rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden divide-y divide-sand dark:divide-umber">
              <Row
                icon={Bookmark}
                label="Saved videos"
                detail="Videos you kept for later"
                count={counts.saved}
                onClick={go(onOpenSaved)}
              />
              <Row
                icon={Award}
                tone="leaf"
                label="My cooking"
                detail="Biryanis you made and your level"
                count={counts.cooked}
                onClick={go(onOpenCooking)}
              />
              <Row
                icon={NotebookPen}
                tone="leaf"
                label="My notes"
                detail="Your notes and star ratings"
                count={counts.notes}
                onClick={go(onOpenNotes)}
              />
              <Row
                icon={ShoppingBasket}
                label="Shopping list"
                detail="Things to buy for cooking"
                count={counts.shopping}
                onClick={go(onOpenShopping)}
              />
            </div>
          </section>

          {/* Settings */}
          <section>
            <h3 className="px-1 mb-2 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300">
              Settings
            </h3>
            <div className="rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden divide-y divide-sand dark:divide-umber">
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                onClick={onToggleDarkMode}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-sand/40 dark:hover:bg-umber/40 cursor-pointer"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-saffron" aria-hidden="true" />
                ) : (
                  <Moon className="w-5 h-5 text-taupe-700 dark:text-taupe-300" aria-hidden="true" />
                )}
                <span className="flex-1 text-sm font-semibold text-charcoal dark:text-cream">Dark screen</span>
                <span
                  aria-hidden="true"
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${darkMode ? 'bg-saffron' : 'bg-sand dark:bg-umber'}`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : ''}`}
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={onClearSearches}
                disabled={!recentSearchCount}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-sand/40 dark:hover:bg-umber/40 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
              >
                <History className="w-5 h-5 text-taupe-700 dark:text-taupe-300" aria-hidden="true" />
                <span className="flex-1 text-sm font-semibold text-charcoal dark:text-cream">
                  Clear search history
                </span>
                <span className="text-sm text-taupe-600 dark:text-taupe-300">
                  {recentSearchCount ? `${recentSearchCount} saved` : 'Empty'}
                </span>
              </button>
              {canInstallApp && (
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-sand/40 dark:hover:bg-umber/40 cursor-pointer"
                >
                  <Download className="w-5 h-5 text-saffron" aria-hidden="true" />
                  <span className="flex-1 text-sm font-semibold text-charcoal dark:text-cream">
                    Add app to home screen
                  </span>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Log out */}
        <div className="px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-sand dark:border-umber">
          {confirmSignOut ? (
            <div className="space-y-2.5">
              <p className="text-sm text-center text-charcoal dark:text-cream">
                Log out? Your things stay safe in your account.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="h-11 rounded-xl text-sm font-bold border border-sand dark:border-umber-light text-charcoal dark:text-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="h-11 rounded-xl text-sm font-bold bg-charcoal dark:bg-cream text-cream dark:text-charcoal cursor-pointer"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="w-full h-11 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-bold border border-sand dark:border-umber-light text-charcoal dark:text-cream hover:border-red-400 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" /> Log out
            </button>
          )}
          <footer className="mt-4 text-center text-xs leading-relaxed text-charcoal dark:text-taupe-200">
            <p>
              Developed by <span className="font-bold">Jahangir</span> · Version {__APP_VERSION__}
            </p>
            <p>© {new Date().getFullYear()} BiryaniVerse. All rights reserved.</p>
          </footer>
        </div>
      </aside>
    </div>
  );
}
