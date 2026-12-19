import { isIos, isStandaloneMode } from '../utils/install';

/**
 * New videos from famous chefs or becoming popular. Null when they could not be loaded.
 * The answer may be a few hours old; with `videoId` it is the latest one.
 */
export async function fetchNewVideos(videoId = '') {
  try {
    const res = await fetch(`/api/new-videos${videoId ? `?for=${encodeURIComponent(videoId)}` : ''}`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.items) ? data.items : null;
  } catch {
    return null;
  }
}

const canPush = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const registration = () => navigator.serviceWorker.getRegistration();

const toBytes = (key) =>
  Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function call(method, body) {
  const res = await fetch('/api/push', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Could not save');
}

/**
 * What this phone can do: { state, publicKey }.
 * 'unavailable' | 'needs-install' (iPhone, not in the app) | 'blocked' | 'off' | 'on'
 */
export async function getPushState() {
  try {
    const { publicKey } = await (await fetch('/api/push')).json();
    if (!publicKey) return { state: 'unavailable' };
    if (!canPush()) return { state: isIos && !isStandaloneMode() ? 'needs-install' : 'unavailable' };
    if (Notification.permission === 'denied') return { state: 'blocked', publicKey };
    const sub = await (await registration())?.pushManager.getSubscription();
    return { state: sub && Notification.permission === 'granted' ? 'on' : 'off', publicKey };
  } catch {
    return { state: 'unavailable' };
  }
}

/** Must be called straight from a tap: the phone asks for permission here. */
export async function switchPushOn(publicKey, prefs) {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';
  const reg = await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(publicKey) }));
  try {
    await call('POST', { ...sub.toJSON(), ...prefs });
  } catch (err) {
    await sub.unsubscribe().catch(() => {});
    throw err;
  }
  // Shows right away that it works, and what the messages look like
  reg
    .showNotification('You will hear from us', {
      body: 'We will tell you about new biryani videos here.',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: 'bv-new-videos',
    })
    .catch(() => {});
  return 'on';
}

export async function switchPushOff() {
  const sub = await (await registration())?.pushManager.getSubscription();
  if (!sub) return;
  await sub.unsubscribe();
  // If this fails, the next message is refused and the server forgets the phone
  await call('DELETE', { endpoint: sub.endpoint }).catch(() => {});
}

export async function savePushPrefs(prefs) {
  const sub = await (await registration())?.pushManager.getSubscription();
  if (sub) await call('POST', { ...sub.toJSON(), ...prefs });
}
