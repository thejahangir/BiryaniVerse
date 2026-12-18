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
  return now - 7 * 86_400_000;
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
      const publishedText = v.publishedTimeText?.simpleText || 'Recent';
      const snippet =
        v.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r) => r.text).join('') ||
        v.descriptionSnippet?.runs?.map((r) => r.text).join('') ||
        '';

      items.push({
        id: v.videoId,
        title: v.title?.runs?.map((r) => r.text).join('') || 'Biryani Recipe',
        channel: v.ownerText?.runs?.[0]?.text || 'Culinary Creator',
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

async function fetchFirstPage(query) {
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    query
  )}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(searchUrl, { headers: YT_HEADERS });
  if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/);
  if (!match) throw new Error('ytInitialData not found');

  const data = JSON.parse(match[1]);
  const sections =
    data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
      ?.contents || [];
  return extractVideoRenderers(sections);
}

async function fetchContinuation(token) {
  const res = await fetch('https://www.youtube.com/youtubei/v1/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': YT_HEADERS['User-Agent'],
    },
    body: JSON.stringify({
      context: { client: { clientName: 'WEB', clientVersion: '2.20240501.00.00' } },
      continuation: token,
    }),
  });
  if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
  const json = await res.json();
  const contItems =
    json?.onResponseReceivedCommands?.[0]?.appendContinuationItemsAction?.continuationItems || [];
  return extractVideoRenderers(contItems);
}

export async function fetchYoutubeSearchPage(query, page = 1) {
  const key = query.trim().toLowerCase() || 'biryani recipe';
  const target = Math.min(Math.max(1, page), MAX_PAGE);

  // Find the furthest page whose continuation token we already know.
  let current = target - 1;
  while (current >= 1 && !continuationCache.has(`${key}:${current}`)) current -= 1;

  let parsed;
  if (current < 1) {
    parsed = await fetchFirstPage(query);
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
  const items = await fetchYoutubeSearchPage(q, page);
  return { items, page, query: q };
}
