const CACHE_NAME = 'biryaniverse-shell-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept cross-origin APIs, YouTube iframes, or live YT search proxy
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-first for HTML page navigations (falls back to cached shell offline)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Stale-while-revalidate for static assets (JS, CSS, images, manifest)
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

// ---- Notifications about new videos (sent by server/announce.js) ----

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() || {};
  } catch {
    // Show the general message below
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || 'New biryani videos', {
        body: data.body || 'Tap to see what is new.',
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-96.png', // the small white sign in the status bar
        image: data.image,
        vibrate: [120, 60, 120],
        actions: data.videoId ? [{ action: 'watch', title: 'Watch now' }] : [],
        tag: 'bv-new-videos', // a newer message replaces an unread one
        renotify: true,
        data: { videoId: data.videoId || '' },
      }),
      self.navigator.setAppBadge?.(data.count || 1).catch(() => {}),
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const videoId = event.notification.data?.videoId || '';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin);
      if (open) {
        if (videoId) open.postMessage({ type: 'open-video', videoId });
        return open.focus();
      }
      return self.clients.openWindow(videoId ? `/?v=${encodeURIComponent(videoId)}` : '/');
    })
  );
});
