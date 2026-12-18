import { handleYoutubeSearch } from '../server/youtubeSearch.js';

// Vercel serverless function: GET /api/yt-search?q=...&page=...
export default async function handler(req, res) {
  try {
    const body = await handleYoutubeSearch(req.url);
    res.setHeader('Content-Type', 'application/json');
    // Let Vercel's CDN reuse identical searches for 10 minutes.
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    res.statusCode = 200;
    res.end(JSON.stringify(body));
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: err?.message || 'Search failed', items: [] }));
  }
}
