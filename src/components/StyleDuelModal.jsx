import { useEffect, useState, useRef } from 'react';
import { useScrollLock } from '../hooks/useScrollLock';
import { useMotionState } from './Presence';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { Clock, Flame, Play, Scale, Wheat, X } from 'lucide-react';
import { pickVideoForSide, STYLE_DUELS } from '../data/styleDuels';
import { youtubeThumb } from '../utils/thumbnails';

const ROWS = [
  { key: 'meat', label: 'Meat', icon: Flame },
  { key: 'rice', label: 'Rice', icon: Wheat },
  { key: 'finish', label: 'Final touch', icon: Scale },
  { key: 'flame', label: 'Cooking time', icon: Clock },
];

function SideCard({ side, video, onWatch, onSearch }) {
  return (
    <article className="flex flex-col rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden min-w-0">
      <div className="px-4 pt-4 pb-3 border-b border-sand/80 dark:border-umber">
        <h3 className="text-lg font-bold text-charcoal dark:text-cream leading-snug">
          {side.name}
        </h3>
        <p className="text-sm text-taupe-600 dark:text-taupe-300 mt-1 leading-relaxed">
          {side.cookWhen}
        </p>
      </div>

      <dl className="px-4 py-3 space-y-2.5 flex-1">
        {ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.key} className="flex items-start gap-2">
              <Icon className="w-3.5 h-3.5 mt-0.5 text-saffron shrink-0" />
              <div className="min-w-0">
                <dt className="text-sm font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400">
                  {row.label}
                </dt>
                <dd className="text-sm text-charcoal dark:text-cream leading-snug">
                  {side[row.key]}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>

      <div className="p-4 pt-0">
        {video ? (
          <button
            type="button"
            onClick={() => onWatch(video)}
            className="w-full flex items-center gap-3 text-left rounded-xl bg-cream dark:bg-espresso border border-sand dark:border-umber p-2 hover:border-saffron transition-colors cursor-pointer"
          >
            <span className="relative w-16 h-11 rounded-lg overflow-hidden bg-black shrink-0">
              {video.thumbnail && (
                <img src={youtubeThumb(video, 'mqdefault')} alt="" loading="lazy" className="w-full h-full object-cover" />
              )}
              <Play className="absolute inset-0 m-auto w-4 h-4 text-white fill-white drop-shadow" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold uppercase tracking-wider text-saffron">
                Watch this recipe
              </span>
              <span className="block text-sm font-semibold text-charcoal dark:text-cream line-clamp-2">
                {video.title}
              </span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSearch(side.searchQuery)}
            className="w-full px-3 py-2.5 rounded-xl text-sm font-bold bg-saffron text-white hover:bg-saffron-hover cursor-pointer"
          >
            Find a {side.name} video
          </button>
        )}
      </div>
    </article>
  );
}

export default function StyleDuelModal({ isOpen, onClose, videos, onWatch, onSearch }) {
  const [duelId, setDuelId] = useState(STYLE_DUELS[0].id);

  const dialogRef = useRef(null);
  const sheetRef = useRef(null);
  const motion = useMotionState();
  useScrollLock(isOpen);
  useDialog({ isOpen, onClose, containerRef: dialogRef });
  useSwipeToClose({ isOpen, onClose, panelRef: sheetRef, direction: 'down', enabledQuery: '(max-width: 639px)' });

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const duel = STYLE_DUELS.find((item) => item.id === duelId) || STYLE_DUELS[0];

  return createPortal(
    <div
      ref={dialogRef}
      data-motion={motion}
      role="dialog"
      aria-modal="true"
      aria-label="Help me choose"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="anim-backdrop absolute inset-0 bg-espresso/80" onClick={onClose} />
      <div ref={sheetRef} className="anim-sheet relative z-10 w-full max-w-4xl max-h-[94vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-cream dark:bg-espresso border border-sand dark:border-umber shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-sand dark:border-umber bg-white/90 dark:bg-charcoal/90">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-saffron">
              Help me choose
            </span>
            <h2 className="text-xl font-bold text-charcoal dark:text-cream leading-snug">
              {duel.question}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full bg-charcoal text-cream dark:bg-umber hover:bg-saffron transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {STYLE_DUELS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDuelId(item.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-bold cursor-pointer transition-colors ${
                  item.id === duel.id
                    ? 'bg-saffron text-white'
                    : 'bg-white dark:bg-charcoal border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SideCard
              side={duel.left}
              video={pickVideoForSide(videos, duel.left)}
              onWatch={onWatch}
              onSearch={onSearch}
            />
            <SideCard
              side={duel.right}
              video={pickVideoForSide(videos, duel.right)}
              onWatch={onWatch}
              onSearch={onSearch}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
