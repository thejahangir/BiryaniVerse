import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCheck,
  ChefHat,
  Loader2,
  Settings,
  Trash2,
  TrendingUp,
  WifiOff,
  X,
} from 'lucide-react';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { useScrollLock } from '../hooks/useScrollLock';
import { youtubeThumb } from '../utils/thumbnails';

const ICON_BUTTON =
  'w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-sand/60 dark:hover:bg-charcoal transition-colors cursor-pointer';
const CARD = 'rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber';

const PUSH_TEXT = {
  off: 'Get a message even when the app is closed',
  on: 'On. At most one message a day, around 6 in the evening',
  blocked: 'Blocked. Allow notifications for BiryaniVerse in your phone settings, then come back',
  'needs-install': 'Add BiryaniVerse to your home screen first, then switch this on there',
};

function SwitchRow({ icon: Icon, title, text, on, busy, disabled, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled || busy}
      onClick={onToggle}
      className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left enabled:cursor-pointer enabled:hover:bg-sand/40 dark:enabled:hover:bg-umber/40"
    >
      <Icon className="w-5 h-5 shrink-0 text-saffron" aria-hidden="true" />
      <span className="flex-1 min-w-0 text-sm">
        <span className="block font-bold">{title}</span>
        <span className="block leading-snug">{text}</span>
      </span>
      {busy ? (
        <Loader2 className="w-5 h-5 mx-3 shrink-0 animate-spin text-saffron" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className={`w-11 h-6 shrink-0 rounded-full p-0.5 transition-colors ${on ? 'bg-saffron' : 'bg-sand dark:bg-umber'} ${disabled ? 'opacity-50' : ''}`}
        >
          <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
        </span>
      )}
    </button>
  );
}

function NotificationSettings({ center }) {
  const { prefs, setPref, pushState, pushBusy, pushError, togglePush } = center;
  return (
    <div className="space-y-5">
      <section>
        <h3 className="px-1 mb-2 text-sm font-bold">Tell me about</h3>
        <div className={`${CARD} overflow-hidden divide-y divide-sand dark:divide-umber`}>
          <SwitchRow
            icon={ChefHat}
            title="Famous chefs"
            text="When Ranveer Brar, Kunal Kapur, Sanjeev Kapoor and other well-known chefs add a biryani video"
            on={prefs.chefs}
            onToggle={() => setPref('chefs', !prefs.chefs)}
          />
          <SwitchRow
            icon={TrendingUp}
            title="Becoming popular"
            text="New biryani videos that thousands of people are watching"
            on={prefs.popular}
            onToggle={() => setPref('popular', !prefs.popular)}
          />
        </div>
      </section>

      {pushState !== 'unavailable' && (
        <section>
          <h3 className="px-1 mb-2 text-sm font-bold">On this phone or computer</h3>
          <div className={`${CARD} overflow-hidden`}>
            <SwitchRow
              icon={BellRing}
              title="Send notifications"
              text={PUSH_TEXT[pushState]}
              on={pushState === 'on'}
              busy={pushBusy}
              disabled={pushState === 'blocked' || pushState === 'needs-install'}
              onToggle={togglePush}
            />
          </div>
          {pushError && (
            <p role="alert" className="mt-2 px-1 text-sm font-semibold text-red-700 dark:text-red-400">
              {pushError}
            </p>
          )}
        </section>
      )}
    </div>
  );
}

function VideoRow({ video, unread, onOpen }) {
  const chef = video.reason === 'chef';
  const Icon = chef ? ChefHat : TrendingUp;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`w-full text-left p-3 rounded-2xl border transition-colors flex gap-3 cursor-pointer hover:border-saffron ${
        unread ? 'bg-white dark:bg-charcoal border-saffron/50' : 'bg-white/60 dark:bg-charcoal/60 border-sand dark:border-umber'
      }`}
    >
      <span className="relative w-28 h-18 rounded-xl overflow-hidden shrink-0 bg-black">
        <img src={youtubeThumb(video, 'mqdefault')} alt="" loading="lazy" className="w-full h-full object-cover" />
        {video.durationSeconds > 0 && (
          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-xs font-bold tabular-nums bg-espresso/85 text-white">
            {video.durationFormatted}
          </span>
        )}
      </span>
      <span className="flex-1 min-w-0 text-sm">
        <span className="flex items-center gap-1.5 text-xs font-bold text-saffron-ink dark:text-saffron">
          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{chef ? `New from ${video.chef}` : 'Becoming popular'}</span>
          {unread && (
            <span className="ml-auto w-2 h-2 rounded-full bg-saffron shrink-0">
              <span className="sr-only">Not seen yet</span>
            </span>
          )}
        </span>
        <span className="mt-0.5 font-bold line-clamp-2 leading-snug">{video.title}</span>
        <span className="mt-0.5 block truncate text-xs">
          {[!chef && video.channel, video.viewsFormatted, timeAgo(video.publishedAt)].filter(Boolean).join(' · ')}
        </span>
      </span>
    </button>
  );
}

function timeAgo(ms) {
  const days = Math.floor((Date.now() - ms) / 86_400_000);
  if (days < 1) return 'Today';
  if (days < 2) return 'Yesterday';
  return `${days} days ago`;
}

function Empty({ icon: Icon, title, text }) {
  return (
    <div className="text-center py-14 px-4 rounded-2xl border border-dashed border-sand dark:border-umber">
      <Icon className="w-8 h-8 text-saffron mx-auto mb-3" aria-hidden="true" />
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm">{text}</p>
    </div>
  );
}

/** The bell, with new videos and the notification settings. `center` comes from useNotifications. */
export default function NotificationBell({ center, onSelectVideo }) {
  const { items, status, readIds, unreadCount, markRead, clearAll, prefs, pushState } = center;
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const dialogRef = useRef(null);
  useScrollLock(open);
  useDialog({ isOpen: open, onClose: () => setOpen(false), containerRef: dialogRef });
  useSwipeToClose({ isOpen: open, onClose: () => setOpen(false), panelRef: dialogRef, direction: 'right' });

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const allOff = !prefs.chefs && !prefs.popular;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setShowSettings(false);
          setOpen(true);
        }}
        aria-label={unreadCount ? `Notifications, ${unreadCount} new` : 'Notifications'}
        title="Notifications"
        className="relative p-2 sm:p-2.5 rounded-full border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-saffron text-white text-xs font-bold flex items-center justify-center shadow-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-hidden={!open}
            inert={!open}
            className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${
              open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="fixed inset-0 bg-espresso/55" onClick={() => setOpen(false)} />

            <aside
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Notifications"
              className={`relative z-10 w-full max-w-md h-full flex flex-col bg-cream dark:bg-espresso text-charcoal dark:text-cream border-l border-sand dark:border-umber shadow-2xl transform transition-transform duration-300 ease-out ${
                open ? 'translate-x-0' : 'translate-x-full'
              }`}
            >
              <div className="flex items-center gap-1 pl-3 pr-2 py-2.5 border-b border-sand dark:border-umber">
                {showSettings && (
                  <button type="button" onClick={() => setShowSettings(false)} aria-label="Back to notifications" className={ICON_BUTTON}>
                    <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
                <h2 className="flex-1 px-2 text-xl font-bold">
                  {showSettings ? 'Notification settings' : 'Notifications'}
                </h2>
                {!showSettings && (
                  <button type="button" onClick={() => setShowSettings(true)} aria-label="Notification settings" className={ICON_BUTTON}>
                    <Settings className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} aria-label="Close notifications" className={ICON_BUTTON}>
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {showSettings ? (
                  <NotificationSettings center={center} />
                ) : (
                  <>
                    {pushState === 'off' && (
                      <button
                        type="button"
                        onClick={() => setShowSettings(true)}
                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-saffron/15 text-left text-sm font-bold cursor-pointer"
                      >
                        <BellRing className="w-5 h-5 shrink-0 text-saffron-ink dark:text-saffron" aria-hidden="true" />
                        <span className="flex-1">Want these even when the app is closed?</span>
                        <span className="text-saffron-ink dark:text-saffron underline underline-offset-4">Turn on</span>
                      </button>
                    )}

                    {items.length > 0 && (
                      <div className="flex items-center justify-between text-sm font-bold">
                        <button
                          type="button"
                          onClick={() => markRead(items.map((v) => v.id))}
                          disabled={!unreadCount}
                          className="min-h-11 px-1 inline-flex items-center gap-1.5 text-leaf dark:text-leaf-light disabled:opacity-0 cursor-pointer"
                        >
                          <CheckCheck className="w-4 h-4" aria-hidden="true" />
                          Mark all as seen
                        </button>
                        <button type="button" onClick={clearAll} className="min-h-11 px-1 inline-flex items-center gap-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                          Clear all
                        </button>
                      </div>
                    )}

                    {items.map((video) => (
                      <VideoRow
                        key={video.id}
                        video={video}
                        unread={!readIds.includes(video.id)}
                        onOpen={() => {
                          markRead([video.id]);
                          onSelectVideo(video);
                          setOpen(false);
                        }}
                      />
                    ))}

                    {items.length === 0 &&
                      (allOff ? (
                        <Empty icon={Bell} title="Notifications are off" text="Tap the settings wheel above to choose what you want to hear about." />
                      ) : status === 'loading' ? (
                        <p role="status" className="py-14 flex items-center justify-center gap-2 text-sm font-semibold">
                          <Loader2 className="w-5 h-5 animate-spin text-saffron" aria-hidden="true" />
                          Looking for new videos…
                        </p>
                      ) : status === 'failed' ? (
                        <Empty icon={WifiOff} title="Could not look for new videos" text="Check your internet. We will try again when you come back to the app." />
                      ) : (
                        <Empty icon={Bell} title="Nothing new right now" text="New biryani videos from famous chefs, and ones becoming popular, will show up here." />
                      ))}
                  </>
                )}
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
