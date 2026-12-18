import { Bookmark, Calendar, Flame, MapPin, Play, Sparkles, TrendingUp, Users } from 'lucide-react';
import { youtubeThumb } from '../utils/thumbnails';

function formatShortDate(dayKey) {
  if (!dayKey) return '';
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function HeroSpotlight({
  video,
  todayKey,
  hotTopicChannelCount = 4,
  isSaved,
  isWatched,
  onToggleSave,
  onSelectChef,
  onWatch,
}) {
  if (!video) return null;

  return (
    <section
      aria-label="Featured Recipe and Discovery"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4E2] to-[#FCE9CC] dark:from-[#26221E] dark:via-charcoal dark:to-[#1C1814] border border-sand dark:border-umber shadow-sm"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Clean Thumbnail Column */}
        <div className="lg:col-span-6 min-w-0 relative aspect-video lg:aspect-auto sm:min-h-[300px] bg-black overflow-hidden">
          <button
            type="button"
            onClick={() => onWatch(video)}
            className="w-full h-full block group cursor-pointer"
          >
            <img
              src={youtubeThumb(video)}
              alt={video.title}
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />

            {/* Uncluttered Thumbnail Overlays: Only Watched bottom-left + Duration bottom-right */}
            {isWatched && (
              <span className="absolute bottom-3.5 left-3.5 px-2.5 py-1 rounded-md text-xs font-bold bg-leaf text-white shadow-sm">
                Watched
              </span>
            )}
            <span className="absolute bottom-3.5 right-3.5 px-2.5 py-1 rounded-md text-xs font-bold tabular-nums bg-espresso/85 text-white">
              {video.durationFormatted}
            </span>
          </button>
        </div>

        {/* Editorial Spotlight Content */}
        <div className="lg:col-span-6 min-w-0 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-4 sm:gap-5">
          <div>
            {/* Multi-Creator Hot Topic & Daily Discovery Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-saffron text-white shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                Discovery of the Day
              </span>

              {todayKey && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/85 dark:bg-espresso border border-sand dark:border-umber text-taupe-600 dark:text-taupe-300">
                  <Calendar className="w-3 h-3 text-saffron" />
                  {formatShortDate(todayKey)}
                </span>
              )}

              {hotTopicChannelCount >= 2 && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-charcoal dark:bg-cream text-cream dark:text-charcoal">
                  <Users className="w-3.5 h-3.5 text-saffron" />
                  Hot Topic • Covered by {hotTopicChannelCount} Channels
                </span>
              )}
            </div>

            <h1 className="font-serif text-xl sm:text-3xl font-bold text-charcoal dark:text-cream leading-tight sm:mb-3">
              {video.title}
            </h1>

            <p className="hidden sm:block text-base text-taupe-700 dark:text-taupe-200 leading-relaxed mb-3.5 sm:mb-4 line-clamp-3">
              {video.description}
            </p>

            {/* Origin, Protein, Language & Viral Metadata Tags (hidden on phones) */}
            <div className="hidden sm:flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-leaf/15 text-leaf dark:bg-leaf/25 dark:text-leaf-light">
                <MapPin className="w-3 h-3" />
                {video.region}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200">
                {video.protein}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-espresso border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200">
                {video.language}
              </span>
              {video.isViral ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-saffron/15 text-saffron-ink dark:text-saffron">
                  <Flame className="w-3 h-3" />
                  Viral 1M+
                </span>
              ) : video.isTrending ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-saffron/15 text-saffron-ink dark:text-saffron">
                  <TrendingUp className="w-3 h-3" />
                  Trending 500K+
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sand/80 dark:border-umber">
            <div className="text-xs text-taupe-600 dark:text-taupe-300">
              <button
                type="button"
                onClick={() => onSelectChef?.(video.channel)}
                title={`Filter all videos by ${video.channel}`}
                className="font-bold text-charcoal dark:text-cream hover:text-saffron transition-colors block text-sm text-left cursor-pointer"
              >
                {video.channel}
              </button>
              <span>
                {video.viewsFormatted} • {video.publishedText}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                aria-label={isSaved ? 'Remove bookmark' : 'Save recipe'}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-saffron bg-saffron/10 text-saffron-ink dark:text-saffron'
                    : 'border-sand dark:border-umber-light bg-white dark:bg-espresso text-charcoal dark:text-cream hover:border-saffron'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-saffron text-saffron' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => onWatch(video)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-saffron hover:bg-saffron-hover text-white shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Watch Recipe
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
