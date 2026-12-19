import { useRef } from 'react';
import { useScrollLock } from '../hooks/useScrollLock';
import { useMotionState } from './Presence';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { Bookmark, Play, Trash2, X } from 'lucide-react';
import { youtubeThumb } from '../utils/thumbnails';
import { categoryLabel } from '../utils/videoEnrichment';

export default function SavedVideosDrawer({
  isOpen,
  onClose,
  savedVideos,
  watchedIds,
  onSelectVideo,
  onRemoveSaved,
}) {
  const dialogRef = useRef(null);
  const motion = useMotionState();
  useScrollLock(isOpen);
  useDialog({ isOpen, onClose, containerRef: dialogRef, closeOnEscape: true });
  useSwipeToClose({ isOpen, onClose, panelRef: dialogRef, direction: 'right' });

  if (!isOpen) return null;

  return (
    <div data-motion={motion} className="fixed inset-0 z-50 flex justify-end">
      <div
        className="anim-backdrop fixed inset-0 bg-espresso/55"
        onClick={onClose}
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Saved Biryani Videos"
        className="anim-drawer relative z-10 w-full max-w-md bg-cream dark:bg-espresso border-l border-sand dark:border-umber h-full flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand dark:border-umber">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-saffron fill-saffron" />
            <div>
              <h2 className="text-xl font-bold text-charcoal dark:text-cream">
                Saved videos
              </h2>
              <p className="text-sm text-taupe-600 dark:text-taupe-300">
                {savedVideos.length} saved
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saved Drawer"
            className="p-2 rounded-full hover:bg-sand/60 dark:hover:bg-charcoal text-charcoal dark:text-cream cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {savedVideos.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-sand dark:border-umber bg-white/70 dark:bg-charcoal/70">
              <div className="w-12 h-12 rounded-full bg-saffron/15 text-saffron flex items-center justify-center mx-auto mb-3">
                <Bookmark className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-charcoal dark:text-cream mb-1">
                No saved videos yet
              </h3>
              <p className="text-sm text-taupe-600 dark:text-taupe-300 max-w-xs mx-auto">
                Tap the{' '}
                <Bookmark className="inline w-3.5 h-3.5 -mt-0.5 text-saffron" aria-label="bookmark" />{' '}
                on any video to keep it here for later.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-full text-sm font-bold bg-saffron text-white hover:bg-saffron-hover transition-colors cursor-pointer"
              >
                Browse videos
              </button>
            </div>
          ) : (
            savedVideos.map((video) => {
              const isWatched = watchedIds.includes(video.id);
              return (
                <div
                  key={video.id}
                  className="flex gap-3 p-3 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber hover:border-saffron/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectVideo(video);
                      onClose();
                    }}
                    className="relative w-32 h-20 rounded-xl overflow-hidden shrink-0 cursor-pointer bg-black"
                  >
                    <img
                      src={youtubeThumb(video, 'mqdefault')}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    {isWatched && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-xs font-bold bg-leaf text-white">
                        Watched
                      </span>
                    )}
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-xs font-bold tabular-nums bg-espresso/85 text-white">
                      {video.durationFormatted}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <span className="text-sm font-bold uppercase tracking-wider text-leaf dark:text-leaf-light">
                        {video.region} • {categoryLabel(video.category)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectVideo(video);
                          onClose();
                        }}
                        className="text-left block w-full cursor-pointer"
                      >
                        <h4 className="text-sm font-bold text-charcoal dark:text-cream line-clamp-2 hover:text-saffron transition-colors">
                          {video.title}
                        </h4>
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1.5">
                      <span className="text-sm text-taupe-600 dark:text-taupe-300 truncate">
                        {video.channel}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectVideo(video);
                            onClose();
                          }}
                          className="p-1.5 rounded-lg text-saffron hover:bg-saffron/10 cursor-pointer"
                          title="Watch video"
                        >
                          <Play className="w-3.5 h-3.5 fill-saffron" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSaved(video.id)}
                          className="p-1.5 rounded-lg text-taupe-500 dark:text-taupe-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
