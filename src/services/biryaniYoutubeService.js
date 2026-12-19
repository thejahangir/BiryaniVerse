import { mentionsBiryani } from '../utils/biryaniWords.js';
import { mockBiryaniVideos } from '../data/mockBiryaniVideos.js';
import { isAskedDish, matchesText } from '../utils/searchVideos.js';
import {
  detectCategory,
  enrichVideoRecord,
  getUploadKey,
  isAboutBiryani,
  isRecipeTitle,
  isTipsTitle,
} from '../utils/videoEnrichment.js';

export const VIDEOS_PER_PAGE = 12;
const LIVE_TIMEOUT_MS = 7500; // our /api/yt-search function (may cold-start + retry)
export const LAST_PAGE = 10; // the server stops here too
const MAX_DURATION_SECONDS = 10800; // Exclude raw multi-hour livestreams
const CACHE_PREFIX = 'biryaniverse_yt_v7:';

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
    'biryani tips and tricks',
    'how to boil basmati rice for biryani perfectly',
    'biryani mistakes to avoid',
    'how to make biryani masala powder at home',
    'birista fried onions for biryani',
    'biryani layering dum technique step by step',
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
    const hasBiryani = mentionsBiryani(trimmed);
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
  return mentionsBiryani(trimmed) ? trimmed : `${trimmed} biryani`;
}

/** Put a live result under the tab it was searched for, only if it really belongs there. */
function applyCategoryContext(item, categoryContext) {
  const video = enrichVideoRecord(item);
  const recipe = isRecipeTitle(item.title);
  const fits =
    (categoryContext === 'Cooking Techniques' && isTipsTitle(item.title)) ||
    (categoryContext === 'Regional Styles' && video.regions.length > 0) ||
    (categoryContext === 'Documentaries' && !recipe && detectCategory(item.title, item.description, item.channel) === 'Documentaries') ||
    (categoryContext === 'Street Food & Reviews' && !recipe && video.category !== 'Documentaries');
  return fits ? { ...video, category: categoryContext } : video;
}

function parseLocalItems(data, categoryContext, customQuery, page) {
  const items = Array.isArray(data?.items) ? data.items : [];
  return items
    // A search for a side dish ("mirchi ka salan") may bring videos that never say biryani
    .filter((item) => isAboutBiryani(item) || isAskedDish(item, customQuery))
    .map((item) => ({
      ...applyCategoryContext({ ...item, source: 'youtube-live' }, categoryContext),
      feedPage: page,
    }));
}

async function fetchLiveVideos(baseQuery, page, categoryContext, customQuery, { order, length }) {
  if (typeof window === 'undefined') return { found: 0, videos: [] };
  try {
    const params = new URLSearchParams({ q: baseQuery, page });
    if (order) params.set('order', order);
    if (length) params.set('length', length);
    const endpoint = `/api/yt-search?${params}`;
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(LIVE_TIMEOUT_MS) });
    if (!res.ok) return { found: 0, videos: [] };
    const data = await res.json();
    return { found: data.items?.length || 0, videos: parseLocalItems(data, categoryContext, customQuery, page) };
  } catch {
    return { found: 0, videos: [] }; // timeout / network error: caller falls back to the curated archive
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

    const uploadKey = getUploadKey(video);
    if (seenTitles.has(uploadKey)) continue;

    seenIds.add(video.id);
    seenTitles.add(uploadKey);
    clean.push(video);
  }

  return clean;
}

function getMatchingCuratedVideos(customQuery = '', categoryContext = 'All') {
  const enriched = mockBiryaniVideos.map(enrichVideoRecord);
  return enriched.filter((v) => {
    if (categoryContext === 'Regional Styles') {
      if (v.category !== 'Regional Styles' && v.region === 'Other') return false;
    } else if (categoryContext !== 'All' && v.category !== categoryContext) {
      return false;
    }

    return matchesText(v, customQuery);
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
  categoryContext = 'All',
  options = {}
) {
  const spoken = options.language ? ` in ${options.language}` : '';
  const baseQuery = buildBaseQuery(customQuery, categoryContext, page) + spoken;
  const cacheKey = `${CACHE_PREFIX}${categoryContext}:${baseQuery.toLowerCase()}:${options.order || ''}:${options.length || ''}:${page}`;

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

  const { found, videos: liveVideos } = await fetchLiveVideos(baseQuery, page, categoryContext, customQuery, options);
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
    // YouTube may answer with videos we drop; that is not the end of the results
    source: found > 0 ? 'live-aggregated' : 'curated-archive',
  };
}
