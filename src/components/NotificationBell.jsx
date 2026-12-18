import { youtubeThumb } from '../utils/thumbnails';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  CheckCheck,
  Clock,
  Flame,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';

export default function NotificationBell({
  notifications,
  readIds,
  onMarkAllRead,
  onClearAll,
  onSelectVideo,
}) {
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const dialogRef = useRef(null);
  useDialog({ isOpen: open, onClose: () => setOpen(false), containerRef: dialogRef });
  useSwipeToClose({ isOpen: open, onClose: () => setOpen(false), panelRef: dialogRef, direction: 'right' });

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Biryani alerts and viral discoveries"
        title="Viral & Masterclass Alerts"
        className="relative p-2 sm:p-2.5 rounded-full border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-saffron text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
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
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-espresso/55 backdrop-blur-xs"
              onClick={() => setOpen(false)}
            />

            {/* Slide-in Right Panel */}
            <aside
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Trending and Masterclass Alerts"
              className={`relative z-10 w-full max-w-md h-full flex flex-col bg-cream dark:bg-espresso border-l border-sand dark:border-umber shadow-2xl transform transition-transform duration-300 ease-out ${
                open ? 'translate-x-0' : 'translate-x-full'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-sand dark:border-umber">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-saffron/15 text-saffron flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold text-charcoal dark:text-cream leading-tight">
                      Viral & Masterclass Alerts
                    </h2>
                    <p className="text-xs text-taupe-600 dark:text-taupe-300">
                      {unreadCount > 0
                        ? `${unreadCount} unread 500K+ & deep-dive discoveries`
                        : 'All viral biryani discoveries caught up'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close notifications panel"
                  className="p-2 rounded-full hover:bg-sand/60 dark:hover:bg-charcoal text-charcoal dark:text-cream transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Bar */}
              {notifications.length > 0 && (
                <div className="px-6 py-2.5 border-b border-sand/70 dark:border-umber bg-white/60 dark:bg-charcoal/60 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-taupe-600 dark:text-taupe-300">
                    {notifications.length}{' '}
                    {notifications.length === 1 ? 'notification' : 'notifications'}
                  </span>
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-bold text-leaf dark:text-leaf-light hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClearAll}
                      className="inline-flex items-center gap-1 text-xs font-bold text-taupe-500 hover:text-red-600 dark:text-taupe-400 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear all
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable Notification Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {notifications.length === 0 ? (
                  <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-sand dark:border-umber bg-white/70 dark:bg-charcoal/70">
                    <Bell className="w-8 h-8 text-saffron mx-auto mb-3 opacity-80" />
                    <h3 className="font-serif text-lg font-semibold text-charcoal dark:text-cream mb-1">
                      No Alerts Right Now
                    </h3>
                    <p className="text-xs sm:text-sm text-taupe-600 dark:text-taupe-300">
                      Load more biryani videos to discover trending 500K+ recipes and masterclasses.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => {
                    const isUnread = !readIds.includes(item.id);
                    const isMasterclass = item.durationSeconds > 1800;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectVideo(item);
                          setOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-2xl border transition-all flex gap-3 cursor-pointer ${
                          isUnread
                            ? 'bg-white dark:bg-charcoal border-saffron/50 shadow-xs hover:border-saffron'
                            : 'bg-white/70 dark:bg-charcoal/60 border-sand dark:border-umber hover:border-saffron/60'
                        }`}
                      >
                        <div className="relative w-28 h-18 rounded-xl overflow-hidden shrink-0 bg-black border border-sand dark:border-umber">
                          <img
                            src={youtubeThumb(item, 'mqdefault')}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums bg-espresso/85 text-white">
                            {item.durationFormatted}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              {item.isViral ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-saffron text-white">
                                  <Flame className="w-2.5 h-2.5" />
                                  Viral 1M+
                                </span>
                              ) : item.isTrending ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-leaf/15 text-leaf dark:text-leaf-light">
                                  <TrendingUp className="w-2.5 h-2.5" />
                                  500K+
                                </span>
                              ) : null}

                              {isMasterclass && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-charcoal dark:bg-cream text-cream dark:text-charcoal">
                                  <Clock className="w-2.5 h-2.5" />
                                  Masterclass
                                </span>
                              )}

                              <span className="text-[10px] font-semibold text-taupe-500 dark:text-taupe-400 truncate">
                                {item.region}
                              </span>
                            </div>

                            <p className="font-serif text-sm font-bold text-charcoal dark:text-cream line-clamp-2 leading-snug">
                              {item.title}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] text-taupe-600 dark:text-taupe-300 truncate">
                              {item.channel} • {item.viewsFormatted}
                            </span>
                            {isUnread && (
                              <span
                                className="w-2 h-2 rounded-full bg-saffron shrink-0"
                                title="Unread"
                              />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
