import { announceNewVideos } from '../../server/announce.js';
import { pushConfig } from '../../server/pushStore.js';

// Vercel calls this every evening (see vercel.json) with CRON_SECRET in the header
export default async function handler(req, res) {
  const reply = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  const secret = (process.env.CRON_SECRET || '').trim();
  const config = pushConfig();
  if (!secret || !config) return reply(200, { skipped: 'Phone notifications are not set up' });
  if (req.headers.authorization !== `Bearer ${secret}`) return reply(401, { error: 'Not allowed' });
  try {
    const result = await announceNewVideos(config);
    console.log('New video notifications:', JSON.stringify(result));
    return reply(200, result);
  } catch (err) {
    console.error('New video notifications failed:', err?.message);
    return reply(500, { error: 'Failed' });
  }
}
