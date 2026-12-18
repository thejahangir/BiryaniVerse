import { Loader2, Sparkles } from 'lucide-react';

/**
 * Below the feed: the infinite-scroll sentinel plus a status line —
 * "finding more", "that's everything" (with retry) or the Load more button.
 */
export default function FeedFooter({
  sentinelRef,
  visibleCount,
  totalCount,
  showingAll,
  liveLoading,
  liveExhausted,
  loadingMore,
  onLoadMore,
}) {
  return (
    <div className="flex flex-col items-center pt-4 gap-2" aria-live="polite">
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      {showingAll && liveLoading ? (
        <p className="inline-flex items-center gap-2 text-sm text-taupe-600 dark:text-taupe-300">
          <Loader2 className="w-4 h-4 animate-spin text-saffron" aria-hidden="true" />
          Finding more videos on YouTube…
        </p>
      ) : showingAll && liveExhausted && !loadingMore ? (
        <div className="text-center space-y-1">
          <p className="text-sm font-semibold text-charcoal dark:text-cream">
            That&rsquo;s everything for now
          </p>
          <p className="text-xs text-taupe-600 dark:text-taupe-300">
            Showing all {totalCount} videos.{' '}
            <button
              type="button"
              onClick={onLoadMore}
              className="font-bold text-saffron-ink dark:text-saffron hover:underline cursor-pointer"
            >
              Try loading more
            </button>
          </p>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full text-sm font-bold bg-saffron hover:bg-saffron-hover border border-saffron hover:border-saffron-hover disabled:opacity-65 disabled:cursor-wait text-white shadow-sm hover:shadow transition-colors cursor-pointer"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Loading more videos…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Load more videos
              </>
            )}
          </button>
          <span className="text-xs text-taupe-500 dark:text-taupe-400">
            Showing {visibleCount} of {totalCount} videos
          </span>
        </>
      )}
    </div>
  );
}
