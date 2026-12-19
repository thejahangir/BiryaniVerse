// Key-free YouTube search scraper shared by the Vite dev/preview middleware
// (vite.config.js) and the Vercel serverless function (api/yt-search.js).

const YT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const MAX_PAGE = 10;

// Continuation tokens keyed by `${query}:${page}`. Survives across requests in
// the dev server and in warm serverless instances; cold instances rebuild it.
const continuationCache = new Map();

function parseDurationText(text = '') {
  const parts = String(text)
    .trim()
    .split(':')
    .map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

function parseViewCountText(text = '') {
  const digits = String(text).replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function parseRelativePublished(text = '') {
  const lower = String(text).toLowerCase();
  const numMatch = lower.match(/(\d+)/);
  const num = numMatch ? Number(numMatch[1]) : 1;
  const now = Date.now();
  if (lower.includes('hour')) return now - num * 3_600_000;
  if (lower.includes('day')) return now - num * 86_400_000;
  if (lower.includes('week')) return now - num * 7 * 86_400_000;
  if (lower.includes('month')) return now - num * 30 * 86_400_000;
  if (lower.includes('year')) return now - num * 365 * 86_400_000;
  if (lower.includes('minute') || lower.includes('second')) return now;
  return 0; // unknown
}

function extractVideoRenderers(sections = []) {
  const items = [];
  let nextToken = null;

  for (const sec of sections) {
    const contents = sec?.itemSectionRenderer?.contents || [];
    for (const c of contents) {
      const v = c?.videoRenderer;
      if (!v?.videoId) continue;

      const durationText = v.lengthText?.simpleText || '';
      const durationSeconds = parseDurationText(durationText);
      if (durationSeconds <= 0) continue; // skip live streams & shorts without length

      const viewText = v.viewCountText?.simpleText || v.shortViewCountText?.simpleText || '';
      const publishedText = v.publishedTimeText?.simpleText || '';
      const snippet =
        v.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r) => r.text).join('') ||
        v.descriptionSnippet?.runs?.map((r) => r.text).join('') ||
        '';

      items.push({
        id: v.videoId,
        title: v.title?.runs?.map((r) => r.text).join('') || 'Biryani Recipe',
        channel: v.ownerText?.runs?.[0]?.text || 'Culinary Creator',
        channelId: v.ownerText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId || '',
        channelAvatar:
          v.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.thumbnail
            ?.thumbnails?.[0]?.url || '',
        description: snippet,
        durationSeconds,
        viewCount: parseViewCountText(viewText),
        publishedText,
        publishedAt: parseRelativePublished(publishedText),
        thumbnail: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
      });
    }

    if (sec?.continuationItemRenderer) {
      nextToken =
        sec.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token || null;
    }
  }

  return { items, nextToken };
}

const REQUEST_TIMEOUT_MS = 3000;
const INNERTUBE_URL = 'https://www.youtube.com/youtubei/v1/search?prettyPrint=false';
const INNERTUBE_CONTEXT = {
  client: { clientName: 'WEB', clientVersion: '2.20241201.00.00', hl: 'en', gl: 'IN' },
};
// Pre-accepted consent cookie so YouTube doesn't serve its consent wall.
const CONSENT_COOKIE = 'SOCS=CAI; CONSENT=YES+1';

async function timedFetch(url, options = {}) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
}

function sectionsFromSearchData(data) {
  return (
    data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
      ?.contents || []
  );
}

async function postInnertube(body) {
  const res = await timedFetch(INNERTUBE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': YT_HEADERS['User-Agent'],
      'Accept-Language': YT_HEADERS['Accept-Language'],
      Cookie: CONSENT_COOKIE,
    },
    body: JSON.stringify({ context: INNERTUBE_CONTEXT, ...body }),
  });
  if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
  return res.json();
}

/**
 * YouTube's own search filter, as its small binary code: videos only, plus
 * most watched first (order=views), over 20 minutes (length=long) and added in
 * the last week or month (uploaded).
 */
function searchParams({ order, length, uploaded }) {
  const since = { week: 0x03, month: 0x04 }[uploaded];
  const filter = [...(since ? [0x08, since] : []), 0x10, 0x01, ...(length === 'long' ? [0x18, 0x02] : [])];
  const bytes = [...(order === 'views' ? [0x08, 0x03] : []), 0x12, filter.length, ...filter];
  return encodeURIComponent(Buffer.from(bytes).toString('base64'));
}

async function fetchFirstPageInnertube(query, options) {
  const data = await postInnertube({ query, params: searchParams(options) });
  return extractVideoRenderers(sectionsFromSearchData(data));
}

async function fetchFirstPageHtml(query, options) {
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    query
  )}&sp=${encodeURIComponent(searchParams(options))}`;
  const res = await timedFetch(searchUrl, { headers: { ...YT_HEADERS, Cookie: CONSENT_COOKIE } });
  if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/);
  if (!match) throw new Error('ytInitialData not found');
  return extractVideoRenderers(sectionsFromSearchData(JSON.parse(match[1])));
}

async function fetchFirstPage(query, options) {
  // Try the lighter JSON endpoint first, then the HTML results page.
  let lastError;
  for (const attempt of [fetchFirstPageInnertube, fetchFirstPageHtml]) {
    try {
      const parsed = await attempt(query, options);
      if (parsed.items.length > 0) return parsed;
      lastError = new Error('No videos in YouTube response');
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function fetchContinuation(token) {
  const json = await postInnertube({ continuation: token });
  const contItems =
    json?.onResponseReceivedCommands?.[0]?.appendContinuationItemsAction?.continuationItems || [];
  return extractVideoRenderers(contItems);
}

// ---- Official YouTube Data API v3 (used when YOUTUBE_API_KEY is set) ----

const apiPageTokens = new Map();

function parseIsoDuration(iso = '') {
  const m = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

function relativeText(ms) {
  const days = Math.max(0, Math.floor((Date.now() - ms) / 86_400_000));
  if (days < 1) return 'Today';
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

async function fetchApiSearchPage(apiKey, query, pageToken, { order, length, uploaded }) {
  const params = new URLSearchParams({
    key: apiKey,
    part: 'snippet',
    type: 'video',
    maxResults: '20',
    q: query,
  });
  if (order === 'views') params.set('order', 'viewCount');
  if (length === 'long') params.set('videoDuration', 'long');
  if (uploaded) {
    const days = uploaded === 'week' ? 7 : 30;
    params.set('publishedAfter', new Date(Date.now() - days * 86_400_000).toISOString());
  }
  if (pageToken) params.set('pageToken', pageToken);
  const res = await timedFetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
  if (!res.ok) throw new Error(`YouTube API HTTP ${res.status}`);
  return res.json();
}

async function fetchViaDataApi(apiKey, query, key, target, options) {
  let current = target - 1;
  while (current >= 1 && !apiPageTokens.has(`${key}:${current}`)) current -= 1;

  let search;
  do {
    const token = current >= 1 ? apiPageTokens.get(`${key}:${current}`) : undefined;
    search = await fetchApiSearchPage(apiKey, query, token, options);
    current = Math.max(current, 0) + 1;
    if (search.nextPageToken) apiPageTokens.set(`${key}:${current}`, search.nextPageToken);
    else if (current < target) return [];
  } while (current < target);

  const ids = (search.items || []).map((it) => it.id?.videoId).filter(Boolean);
  if (!ids.length) return [];

  const details = await timedFetch(
    `https://www.googleapis.com/youtube/v3/videos?${new URLSearchParams({
      key: apiKey,
      part: 'contentDetails,statistics,snippet',
      id: ids.join(','),
    })}`
  );
  if (!details.ok) throw new Error(`YouTube API HTTP ${details.status}`);
  const detailJson = await details.json();

  // The details come back in any order; keep YouTube's ranking
  const byId = new Map((detailJson.items || []).map((v) => [v.id, v]));
  return ids
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((v) => {
      const publishedAt = Date.parse(v.snippet?.publishedAt) || Date.now();
      return {
        id: v.id,
        title: v.snippet?.title || 'Biryani Recipe',
        channel: v.snippet?.channelTitle || 'Culinary Creator',
        channelId: v.snippet?.channelId || '',
        channelAvatar: '',
        description: v.snippet?.description || '',
        durationSeconds: parseIsoDuration(v.contentDetails?.duration),
        viewCount: Number(v.statistics?.viewCount) || 0,
        publishedText: relativeText(publishedAt),
        publishedAt,
        thumbnail: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
      };
    })
    .filter((v) => v.durationSeconds > 0);
}

const cacheKeyFor = (query, { order = '', length = '', uploaded = '' }) =>
  `${query.trim().toLowerCase() || 'biryani recipe'}|${order}|${length}|${uploaded}`;

export async function fetchYoutubeSearchPage(query, page = 1, options = {}) {
  const apiKey = typeof process !== 'undefined' ? process.env?.YOUTUBE_API_KEY : undefined;
  if (apiKey) {
    const key = cacheKeyFor(query, options);
    const target = Math.min(Math.max(1, page), MAX_PAGE);
    try {
      const items = await fetchViaDataApi(apiKey, query, key, target, options);
      if (items.length) return items;
    } catch {
      // Quota exhausted or API error: fall through to the scraper below.
    }
  }
  return scrapeYoutubeSearchPage(query, page, options);
}

async function scrapeYoutubeSearchPage(query, page, options) {
  const key = cacheKeyFor(query, options);
  const target = Math.min(Math.max(1, page), MAX_PAGE);

  // Find the furthest page whose continuation token we already know.
  let current = target - 1;
  while (current >= 1 && !continuationCache.has(`${key}:${current}`)) current -= 1;

  let parsed;
  if (current < 1) {
    parsed = await fetchFirstPage(query, options);
    current = 1;
  } else {
    parsed = await fetchContinuation(continuationCache.get(`${key}:${current}`));
    current += 1;
  }
  if (parsed.nextToken) continuationCache.set(`${key}:${current}`, parsed.nextToken);

  // Walk forward through continuations until we reach the requested page.
  while (current < target) {
    const token = continuationCache.get(`${key}:${current}`);
    if (!token) return [];
    parsed = await fetchContinuation(token);
    current += 1;
    if (parsed.nextToken) continuationCache.set(`${key}:${current}`, parsed.nextToken);
  }

  return parsed.items;
}

export async function handleYoutubeSearch(rawUrl) {
  const urlObj = new URL(rawUrl || '/', 'http://localhost');
  const q = urlObj.searchParams.get('q') || 'Biryani recipe';
  const page = Math.max(1, Number(urlObj.searchParams.get('page') || 1) || 1);
  const items = await fetchYoutubeSearchPage(q, page, {
    order: urlObj.searchParams.get('order') === 'views' ? 'views' : '',
    length: urlObj.searchParams.get('length') === 'long' ? 'long' : '',
  });
  // Treat an empty result as a failure so it isn't cached by the CDN or client.
  if (!items.length) throw new Error('No videos found');
  return { items, page, query: q };
}
