import { mockBiryaniVideos } from '../data/mockBiryaniVideos.js';
import {
  enrichVideoRecord,
  getNormalizedTitleKey,
} from '../utils/videoEnrichment.js';

const PIPED_INSTANCES = [
  'https://kavin.rocks',
  'https://projectsegfau.lt',
  'https://syncpundit.io',
  'https://leptons.xyz',
  'https://private.coffee',
  'https://privacy.com.de',
  'https://adminforge.de',
  'https://piped.yt',
];

const INVIDIOUS_INSTANCES = [
  'https://yt.chocolatemoo53.com',
  'https://nadeko.net',
  'https://nerdvpn.de',
  'https://tiekoetter.com',
];

export const VIDEOS_PER_PAGE = 12;
const TIMEOUT_MS = 3500;
const MAX_DURATION_SECONDS = 10800; // Exclude raw multi-hour livestreams
const CACHE_PREFIX = 'biryaniverse_yt_v4:';

const PIPED_PAGE_MODIFIERS = [
  '',
  ' hyderabadi dum',
  ' lucknowi awadhi',
  ' kolkata',
  ' donne',
  ' malabar',
  ' street food',
  ' documentary',
  ' veg kathal',
];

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

let fastestInstance = null;

function getCandidateInstances() {
  const localProxy =
    typeof window !== 'undefined' && window.location?.origin
      ? [{ type: 'local-yt', url: `${window.location.origin}/api/yt-search` }]
      : [];

  return [
    ...localProxy,
    ...INVIDIOUS_INSTANCES.map((url) => ({ type: 'invidious', url })),
    ...PIPED_INSTANCES.map((url) => ({ type: 'piped', url })),
  ];
}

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

function buildRotatedQuery(baseQuery, page) {
  const modifier = PIPED_PAGE_MODIFIERS[(page - 1) % PIPED_PAGE_MODIFIERS.length];
  if (!modifier) return baseQuery;
  const modWord = modifier.trim().split(' ')[0].toLowerCase();
  if (baseQuery.toLowerCase().includes(modWord)) {
    return `${baseQuery} ${page > 1 ? 'authentic' : ''}`.trim();
  }
  return `${baseQuery}${modifier}`;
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
  if (categoryContext === 'Street Food & Reviews') {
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

function parsePipedItems(data, categoryContext) {
  const items = Array.isArray(data?.items) ? data.items : [];
  return items
    .filter((item) => item?.type === 'stream' || item?.url?.includes('/watch?v='))
    .map((item) => {
      const idMatch = item.url?.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
      const id = idMatch ? idMatch[1] : null;
      if (!id) return null;

      return applyCategoryContext(
        {
          id,
          title: item.title || 'Biryani Recipe',
          channel: item.uploaderName || 'Culinary Creator',
          channelAvatar: item.uploaderAvatar || '',
          description: item.shortDescription || item.title || '',
          durationSeconds: Number(item.duration) || 0,
          viewCount: Number(item.views) || 0,
          publishedText: item.uploadedDate || 'Recent',
          publishedAt: Number(item.uploaded) || Date.now() - 86_400_000 * 7,
          thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          source: 'piped',
        },
        categoryContext
      );
    })
    .filter(Boolean);
}

function parseInvidiousItems(data, categoryContext) {
  const items = Array.isArray(data) ? data : [];
  return items
    .filter((item) => item?.type === 'video' && item?.videoId)
    .map((item) => {
      const bestThumb =
        item.videoThumbnails?.find((t) => t.quality === 'high')?.url ||
        item.videoThumbnails?.[0]?.url;

      return applyCategoryContext(
        {
          id: item.videoId,
          title: item.title || 'Biryani Recipe',
          channel: item.author || 'Culinary Creator',
          channelAvatar: '',
          description: item.description || item.title || '',
          durationSeconds: Number(item.lengthSeconds) || 0,
          viewCount: Number(item.viewCount) || 0,
          publishedText: item.publishedText || 'Recent',
          publishedAt: item.published ? Number(item.published) * 1000 : Date.now() - 86_400_000 * 7,
          thumbnail: bestThumb || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`,
          source: 'invidious',
        },
        categoryContext
      );
    });
}

async function fetchFromSingleInstance(instance, baseQuery, page, categoryContext) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    if (instance.type === 'local-yt') {
      const endpoint = `${instance.url}?q=${encodeURIComponent(baseQuery)}&page=${page}`;
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const videos = parseLocalItems(json, categoryContext);
      if (!videos.length) throw new Error('Empty local YouTube search');
      return { videos, instance };
    }

    if (instance.type === 'piped') {
      const pipedQuery = buildRotatedQuery(baseQuery, page);
      const endpoint = `${instance.url}/search?q=${encodeURIComponent(pipedQuery)}&filter=videos`;
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const videos = parsePipedItems(json, categoryContext);
      if (!videos.length) throw new Error('Empty Piped search');
      return { videos, instance };
    }

    const endpoint = `${instance.url}/api/v1/search?q=${encodeURIComponent(baseQuery)}&type=video&page=${page}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const videos = parseInvidiousItems(json, categoryContext);
    if (!videos.length) throw new Error('Empty Invidious search');
    return { videos, instance };
  } finally {
    clearTimeout(timer);
  }
}

async function raceInstanceWaves(baseQuery, page, categoryContext) {
  const candidates = getCandidateInstances();
  const ordered = fastestInstance
    ? [
        fastestInstance,
        ...candidates.filter((inst) => inst.url !== fastestInstance.url),
      ]
    : candidates;

  if (fastestInstance) {
    try {
      const quick = await fetchFromSingleInstance(
        fastestInstance,
        baseQuery,
        page,
        categoryContext
      );
      return quick.videos;
    } catch {
      fastestInstance = null;
    }
  }

  for (let i = 0; i < ordered.length; i += 3) {
    const wave = ordered.slice(i, i + 3);
    try {
      const winner = await Promise.any(
        wave.map((inst) => fetchFromSingleInstance(inst, baseQuery, page, categoryContext))
      );
      fastestInstance = winner.instance;
      return winner.videos;
    } catch {
      // Advance to next wave of 3 instances
    }
  }

  return [];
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
 * Fetches key-free Biryani YouTube videos from our local YouTube search
 * endpoint and public Piped & Invidious instances in parallel waves of 3
 * (3.5s AbortController timeout), caches paginated results in sessionStorage,
 * rotates category-specific queries on Regional Styles, Documentaries, etc.,
 * and merges matching curated videos on page 1.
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
          fastestInstance: fastestInstance?.url || null,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const liveVideos = await raceInstanceWaves(baseQuery, page, categoryContext);
  const curatedMatches =
    page === 1 ? getMatchingCuratedVideos(customQuery, categoryContext) : [];

  const combined =
    page === 1
      ? cleanAndDeduplicate([...curatedMatches, ...liveVideos])
      : cleanAndDeduplicate(liveVideos);

  try {
    if (combined.length > 0) {
      sessionStorage.setItem(cacheKey, JSON.stringify(combined));
    }
  } catch {
    // Ignore storage quota errors
  }

  return {
    videos: combined,
    source: liveVideos.length > 0 ? 'live-aggregated' : 'curated-archive',
    fastestInstance: fastestInstance?.url || null,
  };
}
