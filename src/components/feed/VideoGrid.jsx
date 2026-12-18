import { Fragment } from 'react';
import { Scale } from 'lucide-react';
import VideoCard from '../VideoCard';

/** Placeholder cards while the first results load. */
export function VideoGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden animate-pulse"
        >
          <div className="aspect-video bg-sand/60 dark:bg-umber" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-1/3 rounded bg-sand dark:bg-umber" />
            <div className="h-4 w-5/6 rounded bg-sand dark:bg-umber" />
            <div className="h-3 w-1/2 rounded bg-sand dark:bg-umber" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Mobile-only "Cook this or that" prompt shown inside the feed. */
function StyleDuelPrompt({ onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="md:hidden col-span-full w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-charcoal border border-saffron/40 text-left cursor-pointer"
    >
      <span>
        <span className="block text-[11px] font-bold uppercase tracking-wider text-saffron-ink dark:text-saffron">
          Can&rsquo;t decide what to cook?
        </span>
        <span className="block font-serif text-base font-semibold text-charcoal dark:text-cream">
          Compare two biryanis side by side and pick one
        </span>
      </span>
      <Scale className="w-5 h-5 text-saffron shrink-0" aria-hidden="true" />
    </button>
  );
}

const DUEL_PROMPT_AFTER = 6;

/** The video cards in grid or list layout, with the duel prompt after the 6th. */
export default function VideoGrid({
  videos,
  viewMode,
  savedIds,
  watchedIds,
  cookedIds,
  onToggleSave,
  onSelectChef,
  onWatch,
  onOpenDuel,
}) {
  const layout = viewMode === 'list' ? 'list' : 'grid';
  return (
    <div
      className={
        layout === 'list' ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      }
    >
      {videos.map((video, idx) => (
        <Fragment key={video.id}>
          <VideoCard
            video={video}
            viewMode={layout}
            isSaved={savedIds.includes(video.id)}
            isWatched={watchedIds.includes(video.id)}
            isCooked={cookedIds.includes(video.id)}
            onToggleSave={onToggleSave}
            onSelectChef={onSelectChef}
            onWatch={onWatch}
          />
          {idx === DUEL_PROMPT_AFTER - 1 && <StyleDuelPrompt onOpen={onOpenDuel} />}
        </Fragment>
      ))}
    </div>
  );
}
