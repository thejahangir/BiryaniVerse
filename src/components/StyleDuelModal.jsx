import { useEffect, useState, useRef } from 'react';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { Clock, Flame, Play, Scale, Wheat, X } from 'lucide-react';
import { pickVideoForSide, STYLE_DUELS } from '../data/styleDuels';
import { youtubeThumb } from '../utils/thumbnails';

const ROWS = [
  { key: 'meat', label: 'Meat', icon: Flame },
  { key: 'rice', label: 'Rice', icon: Wheat },
  { key: 'finish', label: 'Finish', icon: Scale },
  { key: 'flame', label: 'On the flame', icon: Clock },
];

function SideCard({ side, video, onWatch, onSearch }) {
  return (
    <article className="flex flex-col rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] overflow-hidden min-w-0">
      <div className="px-4 pt-4 pb-3 border-b border-[#EADFCF]/80 dark:border-[#352F29]">
        <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug">
          {side.name}
        </h3>
        <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-1 leading-relaxed">
          {side.cookWhen}
        </p>
      </div>

      <dl className="px-4 py-3 space-y-2.5 flex-1">
        {ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.key} className="flex items-start gap-2">
              <Icon className="w-3.5 h-3.5 mt-0.5 text-[#E58A22] shrink-0" />
              <div className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#85796D] dark:text-[#A3988C]">
                  {row.label}
                </dt>
                <dd className="text-sm text-[#24211E] dark:text-[#FFF8ED] leading-snug">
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
            className="w-full flex items-center gap-3 text-left rounded-xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] p-2 hover:border-[#E58A22] transition-colors cursor-pointer"
          >
            <span className="relative w-16 h-11 rounded-lg overflow-hidden bg-black shrink-0">
              {video.thumbnail && (
                <img src={youtubeThumb(video, 'mqdefault')} alt="" loading="lazy" className="w-full h-full object-cover" />
              )}
              <Play className="absolute inset-0 m-auto w-4 h-4 text-white fill-white drop-shadow" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#E58A22]">
                Watch this one
              </span>
              <span className="block text-xs font-semibold text-[#24211E] dark:text-[#FFF8ED] line-clamp-2">
                {video.title}
              </span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSearch(side.searchQuery)}
            className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-[#E58A22] text-white hover:bg-[#CF7816] cursor-pointer"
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
  useDialog({ isOpen, onClose, containerRef: dialogRef });
  useSwipeToClose({ isOpen, onClose, panelRef: sheetRef, direction: 'down', enabledQuery: '(max-width: 639px)' });

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const duel = STYLE_DUELS.find((item) => item.id === duelId) || STYLE_DUELS[0];

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Cook this or that"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="absolute inset-0 bg-[#181512]/80 backdrop-blur-sm" onClick={onClose} />
      <div ref={sheetRef} className="relative z-10 w-full max-w-4xl max-h-[94vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#EADFCF] dark:border-[#352F29] bg-white/90 dark:bg-[#24211E]/90">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E58A22]">
              Cook this or that
            </span>
            <h2 className="font-serif text-xl font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug">
              {duel.question}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cook this or that"
            className="p-2 rounded-full bg-[#24211E] text-[#FFF8ED] dark:bg-[#352F29] hover:bg-[#E58A22] transition-colors cursor-pointer shrink-0"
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
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  item.id === duel.id
                    ? 'bg-[#E58A22] text-white'
                    : 'bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]'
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
