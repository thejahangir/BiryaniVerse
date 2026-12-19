import { mockBiryaniVideos } from '../data/mockBiryaniVideos.js';
import {
  enrichVideoRecord,
  getNormalizedTitleKey,
  isRecipeTitle,
} from '../utils/videoEnrichment.js';

export const VIDEOS_PER_PAGE = 12;
const LIVE_TIMEOUT_MS = 7500; // our /api/yt-search function (may cold-start + retry)
const MAX_DURATION_SECONDS = 10800; // Exclude raw multi-hour livestreams
const CACHE_PREFIX = 'biryaniverse_yt_v6:';

const CATEGORY_QUERY_POOLS = {
  'Regional Styles': [
    'regional biryani styles India Hyderabadi Lucknowi Kolkata',
    'Hyderabadi kachchi dum biryani authentic recipe',
    'Lucknowi Awadhi yakhni pukki biryani recipe',
    'Kolkata mutton aloo biryani authentic',
    'Bengaluru Donne biryani military hotel style',
    'Thalassery Malabar kaima biryani Kerala',
    'Ambur Dindigul Seeraga Samba biryani',
    'Bhatkali Sindhi Bohri regional biryani',
  ],
  Documentaries: [
    'biryani documentary history India',
    'history of biryani Raja Rasoi documentary',
    'biryani story street food documentary Eater BBC',
    'origin of Hyderabadi Lucknowi Kolkata biryani documentary',
    'oldest biryani kitchen India documentary',
    'how biryani evolved India culinary documentary',
  ],
  'Cooking Techniques': [
    'biryani cooking techniques dum seal birista tips',
    'kachchi vs pakki biryani masterclass technique',
    'how to boil basmati rice for biryani perfectly',
    'biryani masala khada spices roasted guide',
  ],
  'Street Food & Reviews': [
    'biryani street food tour India review',
    'Hyderabad Lucknow Kolkata famous biryani review',
    'giant deg street biryani making India',
    'Old Delhi Jama Masjid Zakaria street biryani',
  ],
};

function buildBaseQuery(customQuery = '', categoryContext = 'All', page = 1) {
  const trimmed = customQuery.trim();
  const pool = CATEGORY_QUERY_POOLS[categoryContext];

  if (pool && pool.length > 0) {
    const poolQuery = pool[(page - 1) % pool.length];
    if (!trimmed) return poolQuery;
    const hasBiryani = /\bbiryani\b/i.test(trimmed);
    const suffix =
      categoryContext === 'Documentaries'
        ? 'documentary history'
        : categoryContext === 'Street Food & Reviews'
          ? 'street food review'
          : categoryContext === 'Cooking Techniques'
            ? 'technique tips'
            : 'regional style';
    return `${hasBiryani ? trimmed : `Biryani ${trimmed}`} ${suffix}`;
  }

  if (!trimmed) return 'Biryani recipe';
  if (/\bbiryani\b/i.test(trimmed)) return trimmed;
  return `Biryani recipe ${trimmed}`;
}

function applyCategoryContext(item, categoryContext) {
  const enriched = enrichVideoRecord(item);
  if (categoryContext === 'Documentaries') {
    return { ...enriched, category: 'Documentaries' };
  }
  if (categoryContext === 'Regional Styles') {
    return { ...enriched, category: 'Regional Styles' };
  }
  if (categoryContext === 'Cooking Techniques') {
    return { ...enriched, category: 'Cooking Techniques' };
  }
  // A recipe that turns up in an eatery search stays a recipe
  if (categoryContext === 'Street Food & Reviews' && !isRecipeTitle(item.title)) {
    return { ...enriched, category: 'Street Food & Reviews' };
  }
  return enriched;
}

function parseLocalItems(data, categoryContext) {
  const items = Array.isArray(data?.items) ? data.items : [];
  return items.map((item) =>
    applyCategoryContext(
      {
        ...item,
        source: 'youtube-live',
      },
      categoryContext
    )
  );
}

async function fetchLiveVideos(baseQuery, page, categoryContext) {
  if (typeof window === 'undefined') return [];
  try {
    const endpoint = `/api/yt-search?q=${encodeURIComponent(baseQuery)}&page=${page}`;
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(LIVE_TIMEOUT_MS) });
    if (!res.ok) return [];
    return parseLocalItems(await res.json(), categoryContext);
  } catch {
    return []; // timeout / network error: caller falls back to the curated archive
  }
}

function cleanAndDeduplicate(videos) {
  const seenIds = new Set();
  const seenTitles = new Set();
  const clean = [];

  for (const video of videos) {
    if (!video?.id || seenIds.has(video.id)) continue;
    // Exclude livestreams (0s) and raw multi-hour streams (> 10800s)
    if (video.durationSeconds <= 0 || video.durationSeconds > MAX_DURATION_SECONDS) {
      continue;
    }

    const titleKey = getNormalizedTitleKey(video.title);
    if (titleKey && seenTitles.has(titleKey)) continue;

    seenIds.add(video.id);
    if (titleKey) seenTitles.add(titleKey);
    clean.push(video);
  }

  return clean;
}

function getMatchingCuratedVideos(customQuery = '', categoryContext = 'All') {
  const enriched = mockBiryaniVideos.map(enrichVideoRecord);
  const q = customQuery.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  return enriched.filter((v) => {
    if (categoryContext === 'Regional Styles') {
      if (v.category !== 'Regional Styles' && v.region === 'Other') return false;
    } else if (categoryContext !== 'All' && v.category !== categoryContext) {
      return false;
    }

    if (!tokens.length) return true;
    const haystack =
      `${v.title} ${v.channel} ${v.region} ${v.protein} ${v.category} ${v.description}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Curated archive videos matching the same query/category that
 * fetchBiryaniVideos merges on page 1, so the UI can render them instantly
 * while the live search is still in flight.
 */
export function getCuratedVideos(customQuery = '', categoryContext = 'All') {
  return cleanAndDeduplicate(getMatchingCuratedVideos(customQuery, categoryContext));
}

/**
 * Fetches Biryani YouTube videos from our /api/yt-search function (Vercel in
 * production, Vite middleware in dev), caches live results in sessionStorage,
 * rotates category-specific queries on Regional Styles, Documentaries, etc.,
 * and merges matching curated videos on page 1. Falls back to the curated
 * archive when live search is unavailable.
 */
export async function fetchBiryaniVideos(
  customQuery = '',
  page = 1,
  categoryContext = 'All'
) {
  const baseQuery = buildBaseQuery(customQuery, categoryContext, page);
  const cacheKey = `${CACHE_PREFIX}${categoryContext}:${baseQuery.toLowerCase()}:${page}`;

  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return {
          videos: parsed,
          source: 'session-cache',
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const liveVideos = await fetchLiveVideos(baseQuery, page, categoryContext);
  const curatedMatches =
    page === 1 ? getMatchingCuratedVideos(customQuery, categoryContext) : [];

  const combined =
    page === 1
      ? cleanAndDeduplicate([...curatedMatches, ...liveVideos])
      : cleanAndDeduplicate(liveVideos);

  try {
    if (liveVideos.length > 0 && combined.length > 0) {
      sessionStorage.setItem(cacheKey, JSON.stringify(combined));
    }
  } catch {
    // Ignore storage quota errors
  }

  return {
    videos: combined,
    source: liveVideos.length > 0 ? 'live-aggregated' : 'curated-archive',
  };
}
