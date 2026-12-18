import { Award, Bookmark, Flame, MapPin, Play, TrendingUp } from 'lucide-react';
import { youtubeThumb, youtubeThumbSrcSet } from '../utils/thumbnails';
import { describeHeat, FLAVOUR_AXES, getFlavourProfile } from '../utils/flavourProfile';
import { regionVars } from '../data/regionThemes';
import FlavourRadar from './cook/FlavourRadar';

/**
 * Pick the single most useful badge for a card, in priority order:
 * cooked by you > viral > trending > region. Returns null when nothing applies.
 */
function getPrimaryBadge(video, isCooked) {
  if (isCooked) {
    return {
      icon: Award,
      label: 'Cooked',
      className: 'bg-leaf text-white',
    };
  }
  if (video.isViral) {
    return {
      icon: Flame,
      label: '10 lakh+ views',
      className: 'bg-saffron text-white',
    };
  }
  if (video.isTrending) {
    return {
      icon: TrendingUp,
      label: 'Popular',
      className:
        'bg-cream dark:bg-espresso border border-saffron/50 text-saffron-ink dark:text-saffron',
    };
  }
  if (video.region && video.region !== 'Other') {
    return {
      icon: MapPin,
      label: video.region,
      style: regionVars(video.region),
      className:
        'bg-(--region)/12 text-(--region) dark:bg-(--region-dark)/20 dark:text-(--region-dark)',
    };
  }
  return null;
}

function PrimaryBadge({ video, isCooked }) {
  const badge = getPrimaryBadge(video, isCooked);
  if (!badge) return null;
  const Icon = badge.icon;
  return (
    <span
      style={badge.style}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${badge.className}`}
    >
      <Icon className="w-3 h-3" aria-hidden="true" />
      {badge.label}
    </span>
  );
}

function FlavourChip({ video }) {
  const profile = getFlavourProfile(video);
  const summary = FLAVOUR_AXES.map((a) => `${a.label} ${profile[a.key]}/5`).join(' · ');
  return (
    <span
      title={summary}
      className="ml-auto inline-flex items-center gap-1 text-[10px] font-bold text-taupe-600 dark:text-taupe-300"
    >
      <FlavourRadar profile={profile} size={22} compact />
      {describeHeat(profile.heat)}
    </span>
  );
}

function SaveButton({ video, isSaved, onToggleSave }) {
  return (
    <button
      type="button"
      onClick={() => onToggleSave(video.id)}
      aria-label={isSaved ? `Remove "${video.title}" from saved` : `Save "${video.title}"`}
      aria-pressed={isSaved}
      title={isSaved ? 'Saved' : 'Save for later'}
      // 44px tap target; negative margin keeps the footer row compact.
      className="-my-2 -mr-2 w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-cream dark:hover:bg-espresso transition-colors cursor-pointer"
    >
      <Bookmark
        className={`w-[18px] h-[18px] ${
          isSaved ? 'fill-saffron text-saffron' : 'text-taupe-500 dark:text-taupe-400'
        }`}
      />
    </button>
  );
}

function Thumbnail({ video, isWatched, onWatch, className = '', sizes }) {
  return (
    <button
      type="button"
      onClick={() => onWatch(video)}
      aria-label={`Watch ${video.title}`}
      className={`relative bg-black overflow-hidden cursor-pointer block ${className}`}
    >
      <img
        src={youtubeThumb(video)}
        srcSet={youtubeThumbSrcSet(video)}
        sizes={sizes}
        alt=""
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="hidden sm:flex absolute inset-0 items-center justify-center bg-espresso/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        <span className="w-11 h-11 rounded-full bg-saffron text-white flex items-center justify-center shadow-lg">
          <Play className="w-5 h-5 fill-white ml-0.5" />
        </span>
      </div>
      {isWatched && (
        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded text-[11px] font-bold bg-leaf text-white shadow-xs">
          Watched
        </span>
      )}
      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded text-[11px] font-bold tabular-nums bg-espresso/85 text-white">
        {video.durationFormatted}
      </span>
    </button>
  );
}

function CardFooter({ video, isSaved, onToggleSave, onSelectChef, showDate = false }) {
  return (
    <div className="pt-2.5 border-t border-sand/70 dark:border-umber flex items-center justify-between gap-2">
      <div className="min-w-0 flex items-baseline gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => onSelectChef?.(video.channel)}
          title={`Show all videos by ${video.channel}`}
          className="font-bold text-charcoal dark:text-cream hover:text-saffron transition-colors truncate cursor-pointer"
        >
          {video.channel}
        </button>
        <span className="shrink-0 text-taupe-600 dark:text-taupe-300">
          · {video.viewsFormatted}
          {showDate && video.publishedText ? ` · ${video.publishedText}` : ''}
        </span>
      </div>
      <SaveButton video={video} isSaved={isSaved} onToggleSave={onToggleSave} />
    </div>
  );
}

export default function VideoCard({
  video,
  viewMode = 'grid',
  isSaved,
  isWatched,
  isCooked,
  onToggleSave,
  onSelectChef,
  onWatch,
}) {
  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row items-stretch bg-white dark:bg-charcoal rounded-2xl border border-sand dark:border-umber overflow-hidden hover:border-saffron/70 hover:shadow-md transition-all">
        <Thumbnail
          video={video}
          isWatched={isWatched}
          onWatch={onWatch}
          className="sm:w-64 aspect-video sm:aspect-auto shrink-0"
          sizes="(min-width: 640px) 256px, calc(100vw - 32px)"
        />

        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <PrimaryBadge video={video} isCooked={isCooked} />
              <FlavourChip video={video} />
            </div>
            <button
              type="button"
              onClick={() => onWatch(video)}
              className="text-left block w-full cursor-pointer"
            >
              <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream group-hover:text-saffron transition-colors line-clamp-2 leading-snug">
                {video.title}
              </h3>
            </button>
            <p className="text-sm text-taupe-600 dark:text-taupe-300 mt-1 line-clamp-2">
              {video.description}
            </p>
          </div>

          <CardFooter
            video={video}
            isSaved={isSaved}
            onToggleSave={onToggleSave}
            onSelectChef={onSelectChef}
            showDate
          />
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-white dark:bg-charcoal rounded-2xl border border-sand dark:border-umber overflow-hidden hover:border-saffron/70 hover:shadow-md transition-all">
      <Thumbnail
        video={video}
        isWatched={isWatched}
        onWatch={onWatch}
        className="aspect-video w-full"
        sizes="(min-width: 1280px) 395px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, calc(100vw - 32px)"
      />

      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <PrimaryBadge video={video} isCooked={isCooked} />
            <FlavourChip video={video} />
          </div>
          <button
            type="button"
            onClick={() => onWatch(video)}
            className="text-left block w-full cursor-pointer"
          >
            <h3 className="font-serif text-base font-bold text-charcoal dark:text-cream leading-snug group-hover:text-saffron transition-colors line-clamp-2">
              {video.title}
            </h3>
          </button>
        </div>

        <CardFooter
          video={video}
          isSaved={isSaved}
          onToggleSave={onToggleSave}
          onSelectChef={onSelectChef}
        />
      </div>
    </article>
  );
}
