import { useCallback, useEffect, useRef, useState } from 'react';
import { USER_DATA_TABLE, supabase } from '../services/supabase';

/** Everything that belongs to a signed-in user and follows them across devices. */
export const EMPTY_USER_DATA = Object.freeze({
  saved: [],
  cooked: [],
  journal: {},
  shopping: [],
  shoppingHave: [],
});

// Where these lived before login existed; moved into the account on first login.
const LEGACY_KEYS = {
  saved: 'biryaniverse_saved_videos',
  cooked: 'biryaniverse_cooked_videos',
  journal: 'biryaniverse_cook_journal',
  shopping: 'biryaniverse_shopping_list',
  shoppingHave: 'biryaniverse_shopping_have',
};

const SAVE_DELAY_MS = 700;
const RETRY_MS = 15_000;
const cacheKey = (uid) => `biryaniverse_user_${uid}`;
// Set while this device has changes the account does not have yet
const unsavedKey = (uid) => `biryaniverse_unsaved_${uid}`;

function markUnsaved(uid, yes) {
  try {
    if (yes) localStorage.setItem(unsavedKey(uid), '1');
    else localStorage.removeItem(unsavedKey(uid));
  } catch {
    // Ignore storage errors
  }
}

/** Was it the connection, or did the account server say no? */
function failedState(error) {
  if (navigator.onLine === false || !error?.code) return 'offline';
  console.error('Could not reach the saved data:', error.code, error.message);
  return 'problem';
}

function normalize(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    saved: Array.isArray(src.saved) ? src.saved : [],
    cooked: Array.isArray(src.cooked) ? src.cooked : [],
    journal: src.journal && typeof src.journal === 'object' && !Array.isArray(src.journal) ? src.journal : {},
    shopping: Array.isArray(src.shopping) ? src.shopping : [],
    shoppingHave: Array.isArray(src.shoppingHave) ? src.shoppingHave : [],
  };
}

const union = (a, b) => [...new Set([...a, ...b])];

/** Combine two copies without losing anything: lists are joined, newest note wins. */
export function mergeUserData(base, extra) {
  const a = normalize(base);
  const b = normalize(extra);
  const journal = { ...a.journal };
  Object.entries(b.journal).forEach(([id, entry]) => {
    if (!journal[id] || (entry?.updatedAt || 0) > (journal[id]?.updatedAt || 0)) journal[id] = entry;
  });
  const shoppingIds = new Set(a.shopping.map((e) => e.id));
  return {
    saved: union(a.saved, b.saved),
    cooked: union(a.cooked, b.cooked),
    journal,
    shopping: [...a.shopping, ...b.shopping.filter((e) => !shoppingIds.has(e.id))],
    shoppingHave: union(a.shoppingHave, b.shoppingHave),
  };
}

const isEmpty = (d) =>
  !d.saved.length && !d.cooked.length && !Object.keys(d.journal).length && !d.shopping.length;

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function readLegacy() {
  const data = normalize(
    Object.fromEntries(Object.entries(LEGACY_KEYS).map(([field, key]) => [field, readJson(key)]))
  );
  return isEmpty(data) ? null : data;
}

function clearLegacy() {
  try {
    Object.values(LEGACY_KEYS).forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
}

/** On log out. Changes that never reached the account stay here for the next log in. */
export function clearUserCache(uid) {
  try {
    if (localStorage.getItem(unsavedKey(uid))) return;
    localStorage.removeItem(cacheKey(uid));
  } catch {
    // Ignore storage errors
  }
}

/**
 * The signed-in user's saved videos, cooked list, notes and shopping list.
 * - Shows the copy cached on this device straight away, then loads the account copy.
 * - Changes are saved to the account shortly after they happen (and retried when offline).
 * - Data saved on this device before login is moved into the account on first login.
 *
 * syncState: 'off' (logged out) | 'loading' | 'saving' | 'saved' | 'offline' | 'problem'
 */
export function useUserData(user) {
  const uid = user?.id || null;
  const [data, setData] = useState(EMPTY_USER_DATA);
  const [syncState, setSyncState] = useState('off');
  const [loadedUid, setLoadedUid] = useState(null);
  const [retryTick, setRetryTick] = useState(0);
  const dirtyRef = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;
  const uidRef = useRef(uid);
  uidRef.current = uid;

  // Load whenever the signed-in user changes.
  useEffect(() => {
    dirtyRef.current = false;
    setLoadedUid(null);
    if (!uid || !supabase) {
      setData(EMPTY_USER_DATA);
      setSyncState('off');
      return undefined;
    }

    let cancelled = false;
    let retryTimer;
    setData(normalize(readJson(cacheKey(uid))));
    setSyncState('loading');

    const load = async () => {
      const { data: row, error } = await supabase
        .from(USER_DATA_TABLE)
        .select('data')
        .eq('user_id', uid)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        // Keep the cached copy on screen and try again; nothing is uploaded until a load succeeds.
        setSyncState(failedState(error));
        retryTimer = setTimeout(load, RETRY_MS);
        return;
      }
      let next = normalize(row?.data);
      // Changes from an earlier visit that never reached the account. With no account
      // copy at all, whatever is on this device was never saved either.
      if (readJson(unsavedKey(uid)) || (!row && !isEmpty(dataRef.current))) dirtyRef.current = true;
      const legacy = readLegacy();
      if (legacy) {
        next = mergeUserData(next, legacy);
        dirtyRef.current = true;
      }
      // Edits made while the account copy was loading are kept too.
      if (dirtyRef.current) next = mergeUserData(next, dataRef.current);
      if (legacy) clearLegacy();
      setData(next);
      setLoadedUid(uid);
      setSyncState('saved');
    };
    load();

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [uid]);

  // Cache locally on every change; upload once the account copy has loaded.
  useEffect(() => {
    if (!uid) return undefined;
    try {
      localStorage.setItem(cacheKey(uid), JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
    if (loadedUid !== uid || !dirtyRef.current) return undefined;

    setSyncState('saving');
    const timer = setTimeout(async () => {
      const { error } = await supabase
        .from(USER_DATA_TABLE)
        .upsert({ user_id: uid, data, updated_at: new Date().toISOString() });
      if (error) {
        setSyncState(failedState(error));
        return;
      }
      if (dataRef.current === data) {
        dirtyRef.current = false;
        markUnsaved(uid, false);
      }
      setSyncState('saved');
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [uid, data, loadedUid, retryTick]);

  // Try again when the connection comes back.
  useEffect(() => {
    if (syncState !== 'offline' && syncState !== 'problem') return undefined;
    const retry = () => setRetryTick((t) => t + 1);
    window.addEventListener('online', retry);
    const timer = setTimeout(retry, RETRY_MS);
    return () => {
      window.removeEventListener('online', retry);
      clearTimeout(timer);
    };
  }, [syncState]);

  /** useState-style setter for one field, e.g. update('saved', prev => [...prev, id]). */
  const update = useCallback((field, valueOrUpdater) => {
    dirtyRef.current = true;
    if (uidRef.current) markUnsaved(uidRef.current, true);
    setData((prev) => {
      const nextValue =
        typeof valueOrUpdater === 'function' ? valueOrUpdater(prev[field]) : valueOrUpdater;
      return nextValue === prev[field] ? prev : { ...prev, [field]: nextValue };
    });
  }, []);

  return {
    data,
    update,
    syncState,
    ready: Boolean(uid) && loadedUid === uid,
  };
}
