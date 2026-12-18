import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchBiryaniVideos,
  getCuratedVideos,
  VIDEOS_PER_PAGE,
} from '../services/biryaniYoutubeService';
import { filterAndSortVideos } from '../utils/filterVideos';

/**
 * The video feed: fetching, client-side filtering, batching and infinite
 * scroll.
 *
 * - On a new `fetchQuery`/`category`, matching curated videos show at once
 *   and page 1 of live YouTube results merges in behind them.
 * - `loadMore` reveals the next 12 already-loaded videos and only fetches the
 *   next live page when that buffer runs low.
 * - Attach `sentinelRef` below the feed to load more automatically when it
 *   comes within ~800px of the viewport.
 *
 * @param {object}   opts
 * @param {string}   opts.fetchQuery   search text sent to the live search
 * @param {string}   opts.category     active category
 * @param {object}   opts.filterState  client-side filters (see utils/filterVideos)
 * @param {Function} [opts.onFirstPage] called with page-1 videos (e.g. deep links)
 */
export function useVideoFeed({ fetchQuery, category, filterState, onFirstPage }) {
  const [videos, setVideos] = useState([]);
  const [visibleCount, setVisibleCount] = useState(VIDEOS_PER_PAGE);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  // True while live YouTube results are still arriving behind curated ones
  const [liveLoading, setLiveLoading] = useState(false);
  // True once a fetch returns nothing new (end of results, or live search down)
  const [liveExhausted, setLiveExhausted] = useState(false);
  const [sourceMode, setSourceMode] = useState('curated-archive');

  const onFirstPageRef = useRef(onFirstPage);
  useEffect(() => {
    onFirstPageRef.current = onFirstPage;
  });

  const filteredVideos = useMemo(
    () => filterAndSortVideos(videos, filterState),
    [videos, filterState]
  );
  const visibleVideos = useMemo(
    () => filteredVideos.slice(0, visibleCount),
    [filteredVideos, visibleCount]
  );

  // Back to the first batch whenever the filters change
  useEffect(() => {
    setVisibleCount(VIDEOS_PER_PAGE);
  }, [filterState]);

  // Page 1: curated immediately, live results merged in when they arrive
  useEffect(() => {
    let cancelled = false;
    setPage(1);
    setVisibleCount(VIDEOS_PER_PAGE);
    setLiveExhausted(false);

    const curated = getCuratedVideos(fetchQuery, category);
    if (curated.length > 0) {
      setVideos(curated);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setLiveLoading(true);

    fetchBiryaniVideos(fetchQuery, 1, category)
      .then((res) => {
        if (cancelled) return;
        if (res.videos.length > 0 || curated.length === 0) setVideos(res.videos);
        setSourceMode(res.source);
        if (res.source === 'curated-archive') setLiveExhausted(true);
        onFirstPageRef.current?.(res.videos);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setLiveLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchQuery, category]);

  const loadMore = async () => {
    if (loadingMore) return;

    // 1. Immediately reveal the next batch of already-loaded videos
    const nextVisible = visibleCount + VIDEOS_PER_PAGE;
    setVisibleCount(nextVisible);

    // 2. Fetch the next live page only when the buffer runs low
    if (filteredVideos.length - nextVisible > VIDEOS_PER_PAGE) return;
    setLoadingMore(true);
    setLiveExhausted(false);
    const nextPage = page + 1;

    try {
      const res = await fetchBiryaniVideos(fetchQuery, nextPage, category);
      const seen = new Set(videos.map((v) => v.id));
      const fresh = res.videos.filter((v) => !seen.has(v.id));
      if (fresh.length === 0) {
        setLiveExhausted(true);
        return;
      }
      setVideos((prev) => {
        const prevIds = new Set(prev.map((v) => v.id));
        return [...prev, ...fresh.filter((v) => !prevIds.has(v.id))];
      });
      setPage(nextPage);
      if (res.source === 'live-aggregated') setSourceMode('live-aggregated');
    } finally {
      setLoadingMore(false);
    }
  };

  // Infinite scroll
  const sentinelRef = useRef(null);
  const loadMoreRef = useRef(loadMore);
  useEffect(() => {
    loadMoreRef.current = loadMore;
  });
  const showingAll = visibleVideos.length >= filteredVideos.length;
  const autoLoadBlocked = loading || loadingMore || (showingAll && (liveLoading || liveExhausted));
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || autoLoadBlocked || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMoreRef.current();
      },
      { rootMargin: '0px 0px 800px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // Re-observe after each batch so a still-visible sentinel triggers again.
  }, [autoLoadBlocked, visibleCount, videos.length]);

  return {
    videos,
    filteredVideos,
    visibleVideos,
    loading,
    loadingMore,
    liveLoading,
    liveExhausted,
    showingAll,
    sourceMode,
    loadMore,
    sentinelRef,
  };
}
