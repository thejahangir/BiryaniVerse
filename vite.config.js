import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const YT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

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

async function fetchYoutubeSearchPage(query, page) {
  const normalizedQ = query.trim().toLowerCase() || 'biryani recipe';
  const prevTokenKey = `${normalizedQ}:${page - 1}`;
  const prevToken = page > 1 ? continuationCache.get(prevTokenKey) : null;

  if (page > 1 && prevToken) {
    const cRes = await fetch('https://www.youtube.com/youtubei/v1/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': YT_HEADERS['User-Agent'],
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: '2.20240501.00.00',
          },
        },
        continuation: prevToken,
      }),
    });

    if (cRes.ok) {
      const cJson = await cRes.json();
      const contItems =
        cJson?.onResponseReceivedCommands?.[0]?.appendContinuationItemsAction?.continuationItems ||
        [];
      const parsed = extractVideoRenderers(contItems);
      if (parsed.nextToken) {
        continuationCache.set(`${normalizedQ}:${page}`, parsed.nextToken);
      }
      if (parsed.items.length > 0) return parsed.items;
    }
  }

  // Initial search (or fallback query if continuation wasn't cached)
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
  const parsed = extractVideoRenderers(sections);

  if (parsed.nextToken) {
    continuationCache.set(`${normalizedQ}:${page}`, parsed.nextToken);
  }
  return parsed.items;
}

function youtubeSearchMiddlewarePlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/yt-search', async (req, res) => {
      try {
        const urlObj = new URL(req.url || '/', 'http://localhost');
        const q = urlObj.searchParams.get('q') || 'Biryani recipe';
        const page = Math.max(1, Number(urlObj.searchParams.get('page') || 1));

        const items = await fetchYoutubeSearchPage(q, page);
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(JSON.stringify({ items, page, query: q }));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err?.message || 'Search failed', items: [] }));
      }
    });
  };

  return {
    name: 'biryaniverse-yt-search-proxy',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: "/BiryaniVerse/",
  plugins: [react(), tailwindcss(), youtubeSearchMiddlewarePlugin()],
});
