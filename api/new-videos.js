import { findNewVideos } from '../server/newVideos.js';

// GET /api/new-videos: new biryani videos from famous chefs, or becoming popular
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  try {
    const { items, reachedYoutube } = await findNewVideos();
    if (!reachedYoutube) throw new Error('YouTube did not answer');
    // One check every 30 minutes is shared by all visitors
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=21600');
    res.end(JSON.stringify({ items }));
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: err?.message || 'Failed', items: [] }));
  }
}
