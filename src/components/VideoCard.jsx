import { Award, Bookmark, Flame, Play, TrendingUp } from 'lucide-react';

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
      <article className="group flex flex-col sm:flex-row items-stretch bg-white dark:bg-[#24211E] rounded-2xl border border-[#EADFCF] dark:border-[#352F29] overflow-hidden hover:border-[#E58A22]/70 hover:shadow-md transition-all">
        {/* Clean Uncluttered Thumbnail with Hover Play Cue */}
        <button
          type="button"
          onClick={() => onWatch(video)}
          className="relative sm:w-64 aspect-video sm:aspect-auto shrink-0 bg-black overflow-hidden cursor-pointer"
        >
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="hidden sm:flex absolute inset-0 items-center justify-center bg-[#181512]/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <span className="w-11 h-11 rounded-full bg-[#E58A22] text-white flex items-center justify-center shadow-lg">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </span>
          </div>
          {isWatched && (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[11px] font-bold bg-[#477447] text-white shadow-xs">
              Watched
            </span>
          )}
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[11px] font-bold tabular-nums bg-[#181512]/85 text-white">
            {video.durationFormatted}
          </span>
        </button>

        {/* Card Body */}
        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22]">
                {video.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#477447]/15 text-[#477447] dark:bg-[#477447]/25 dark:text-[#8CCF8C]">
                {video.region}
              </span>
              {isCooked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#477447] text-white">
                  <Award className="w-2.5 h-2.5" />
                  Cooked
                </span>
              )}
              {video.isViral ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E58A22] text-white">
                  <Flame className="w-3 h-3" />
                  Viral 1M+
                </span>
              ) : video.isTrending ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF8ED] dark:bg-[#181512] border border-[#E58A22]/50 text-[#C97110] dark:text-[#E58A22]">
                  <TrendingUp className="w-3 h-3" />
                  Trending 500K+
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onWatch(video)}
              className="text-left block w-full cursor-pointer"
            >
              <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] group-hover:text-[#E58A22] transition-colors line-clamp-2 leading-snug">
                {video.title}
              </h3>
            </button>

            <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-1 line-clamp-2">
              {video.description}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EADFCF]/60 dark:border-[#352F29]">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onSelectChef?.(video.channel)}
                title={`Filter videos by ${video.channel}`}
                className="text-xs font-bold text-[#24211E] dark:text-[#FFF8ED] hover:text-[#E58A22] transition-colors truncate cursor-pointer"
              >
                {video.channel}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                aria-label={isSaved ? 'Remove bookmark' : 'Save video'}
                className="p-1.5 rounded-full hover:bg-[#FFF8ED] dark:hover:bg-[#181512] transition-colors cursor-pointer shrink-0"
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    isSaved ? 'fill-[#E58A22] text-[#E58A22]' : 'text-[#85796D] dark:text-[#A3988C]'
                  }`}
                />
              </button>
            </div>

            <span className="text-xs text-[#6E645A] dark:text-[#B5AA9D] whitespace-nowrap">
              {video.viewsFormatted} • {video.publishedText}
            </span>
          </div>
        </div>
      </article>
    );
  }

  // Grid Card View
  return (
    <article className="group flex flex-col bg-white dark:bg-[#24211E] rounded-2xl border border-[#EADFCF] dark:border-[#352F29] overflow-hidden hover:border-[#E58A22]/70 hover:shadow-md transition-all">
      {/* Uncluttered Thumbnail: ONLY Watched bottom-left + Duration bottom-right; subtle hover preview */}
      <button
        type="button"
        onClick={() => onWatch(video)}
        className="relative aspect-video w-full bg-black overflow-hidden cursor-pointer block"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Desktop-only subtle hover overlay */}
        <div className="hidden sm:flex absolute inset-0 flex-col items-center justify-center gap-2 bg-[#181512]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          <span className="w-11 h-11 rounded-full bg-[#E58A22] text-white flex items-center justify-center shadow-lg scale-95 group-hover:scale-100 transition-transform">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#181512]/80 text-[#FFF8ED] backdrop-blur-xs">
            Marinate • Parboil • Dum
          </span>
        </div>

        {isWatched && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded text-[11px] font-bold bg-[#477447] text-white shadow-xs">
            Watched
          </span>
        )}
        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded text-[11px] font-bold tabular-nums bg-[#181512]/85 text-white">
          {video.durationFormatted}
        </span>
      </button>

      {/* Card Body */}
      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22]">
              {video.category}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#477447]/15 text-[#477447] dark:bg-[#477447]/25 dark:text-[#8CCF8C]">
              {video.region}
            </span>
            {isCooked && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#477447] text-white">
                <Award className="w-2.5 h-2.5" />
                Cooked
              </span>
            )}
            {video.isViral ? (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E58A22] text-white">
                <Flame className="w-2.5 h-2.5" />
                Viral 1M+
              </span>
            ) : video.isTrending ? (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF8ED] dark:bg-[#181512] border border-[#E58A22]/50 text-[#C97110] dark:text-[#E58A22]">
                <TrendingUp className="w-2.5 h-2.5" />
                500K+
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onWatch(video)}
            className="text-left block w-full cursor-pointer"
          >
            <h3 className="font-serif text-base font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug group-hover:text-[#E58A22] transition-colors line-clamp-2">
              {video.title}
            </h3>
          </button>
        </div>

        {/* Footer: Clickable Creator Name + Bookmark right beside it */}
        <div className="pt-2.5 border-t border-[#EADFCF]/70 dark:border-[#352F29] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectChef?.(video.channel)}
              title={`Filter all videos by ${video.channel}`}
              className="text-xs font-bold text-[#24211E] dark:text-[#FFF8ED] hover:text-[#E58A22] transition-colors truncate cursor-pointer"
            >
              {video.channel}
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(video.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Save video'}
              title={isSaved ? 'Saved' : 'Save for later'}
              className="p-1 rounded-full hover:bg-[#FFF8ED] dark:hover:bg-[#181512] transition-colors cursor-pointer shrink-0"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isSaved ? 'fill-[#E58A22] text-[#E58A22]' : 'text-[#85796D] dark:text-[#A3988C]'
                }`}
              />
            </button>
          </div>

          <span className="text-[11px] text-[#6E645A] dark:text-[#B5AA9D] shrink-0">
            {video.viewsFormatted}
          </span>
        </div>
      </div>
    </article>
  );
}
