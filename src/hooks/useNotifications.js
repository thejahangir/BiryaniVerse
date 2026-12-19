import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchNewVideos,
  getPushState,
  savePushPrefs,
  switchPushOff,
  switchPushOn,
} from '../services/notifications';
import { enrichVideoRecord } from '../utils/videoEnrichment';
import { useLocalStorageState } from './useLocalStorageState';

const CHECK_AGAIN_MS = 30 * 60_000;
const DEFAULT_PREFS = { chefs: true, popular: true };

/**
 * New videos for the bell, what has been seen, and the notification settings.
 * All of it belongs to this phone, not to the account.
 */
export function useNotifications() {
  const [videos, setVideos] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'
  const [readIds, setReadIds] = useLocalStorageState('biryaniverse_notifications_read', []);
  const [clearedIds, setClearedIds] = useLocalStorageState('biryaniverse_notifications_cleared', []);
  const [prefs, setPrefs] = useLocalStorageState('biryaniverse_notification_settings', DEFAULT_PREFS);
  const [push, setPush] = useState({ state: 'unavailable' });
  const [pushBusy, setPushBusy] = useState(false);
  const [pushError, setPushError] = useState('');

  const show = useCallback((found) => {
    setVideos(found.map((v) => enrichVideoRecord({ ...v, source: 'youtube-live' })));
    setStatus('ready');
  }, []);
  const lookUp = useCallback(
    async (videoId) => {
      const found = await fetchNewVideos(videoId);
      if (found?.some((v) => v.id === videoId)) show(found);
    },
    [show]
  );

  // Look at the start, and again when people come back to the app
  useEffect(() => {
    let checkedAt = 0;
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - checkedAt < CHECK_AGAIN_MS) return;
      checkedAt = Date.now();
      const found = await fetchNewVideos();
      if (stopped) return;
      if (found) {
        show(found);
      } else {
        checkedAt = 0; // try again next time
        setStatus((s) => (s === 'ready' ? s : 'failed'));
      }
    };
    check();
    document.addEventListener('visibilitychange', check);
    getPushState().then((p) => !stopped && setPush(p));
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', check);
    };
  }, [show]);

  const items = useMemo(
    () =>
      videos.filter(
        (v) => (v.reason === 'chef' ? prefs.chefs : prefs.popular) && !clearedIds.includes(v.id)
      ),
    [videos, prefs, clearedIds]
  );
  const unreadCount = items.filter((v) => !readIds.includes(v.id)).length;

  // The little number on the app icon
  useEffect(() => {
    if (status !== 'ready') return;
    const done = unreadCount ? navigator.setAppBadge?.(unreadCount) : navigator.clearAppBadge?.();
    done?.catch?.(() => {});
  }, [status, unreadCount]);

  const remember = (ids) => (prev) => [...new Set([...prev, ...ids])].slice(-200);
  const markRead = useCallback((ids) => setReadIds(remember(ids)), [setReadIds]);
  const clearAll = () => setClearedIds(remember(items.map((v) => v.id)));

  const run = async (job) => {
    setPushBusy(true);
    setPushError('');
    let worked = true;
    try {
      await job();
    } catch {
      worked = false;
      setPushError('That did not work. Check your internet and try again.');
    }
    setPushBusy(false);
    return worked;
  };
  const togglePush = () =>
    run(async () => {
      if (push.state === 'on') {
        await switchPushOff();
        setPush((p) => ({ ...p, state: 'off' }));
      } else {
        const state = await switchPushOn(push.publicKey, prefs);
        setPush((p) => ({ ...p, state }));
      }
    });
  const setPref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    if (push.state === 'on') run(() => savePushPrefs(next));
  };

  return {
    items, videos, status, readIds, unreadCount, lookUp, markRead, clearAll,
    prefs, setPref, pushState: push.state, pushBusy, pushError, togglePush,
  };
}
