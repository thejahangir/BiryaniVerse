const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;

/** Opened from the home screen icon, not in a browser tab. */
export function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    ['standalone', 'fullscreen', 'minimal-ui'].some(
      (mode) => window.matchMedia?.(`(display-mode: ${mode})`).matches
    ) || window.navigator.standalone === true
  );
}

export const isIos = /iphone|ipad|ipod/i.test(ua);

const isPhone = /iphone|ipod|android.*mobile/i.test(ua);

/** Google and link previews must see the real pages. */
const isBot = /bot|crawl|spider|lighthouse|google-inspectiontool|facebookexternalhit|preview/i.test(ua);

/** Browsers inside other apps cannot install anything. */
export const isInAppBrowser =
  /FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|Snapchat|LinkedInApp|Pinterest|TikTok|musical_ly|GSA\/|; wv\)/i.test(ua);

/** Chrome on iPhone has its Share button at the top, Safari at the bottom. */
export const isIosChrome = /CriOS/i.test(ua);

// Links from "forgot password" and "confirm email" messages have to work in the
// browser. Read once here, before the login code clears them from the address.
const isAuthLink =
  typeof window !== 'undefined' &&
  /access_token=|refresh_token=|type=(recovery|signup|magiclink|invite|email)|token_hash=|[?&]code=|error_code=/.test(
    window.location.hash + window.location.search
  );

/** True on a phone browser: the visitor has to install the app first. */
export function mustInstall() {
  return isPhone && !isBot && !isAuthLink && !isStandaloneMode();
}

/** Opens this page in Chrome from inside another Android app. */
export function chromeLink() {
  const { host, pathname, search } = window.location;
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`;
}

export const DISMISS_STORAGE_KEY = 'biryaniverse_pwa_dismissed_at';

/** Keeps the small install banner away for a week. */
export function dismissInstallBanner() {
  try {
    localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage blocked
  }
}
