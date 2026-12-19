import { pushConfig, removeSubscription, saveSubscription } from '../server/pushStore.js';

// The only addresses browsers use for push, so nobody can make us call other sites
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

function validEndpoint(endpoint) {
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && endpoint.length < 1000 && PUSH_HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

const validKey = (k) => typeof k === 'string' && /^[\w-]{16,120}=*$/.test(k);

async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // Vercel
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 5000) throw new Error('Too long');
  }
  return JSON.parse(text);
}

// GET /api/push: the public key, or null while phone notifications are not set up
// POST: switch on (or change settings) for this phone. DELETE: switch off
export default async function handler(req, res) {
  const reply = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  const config = pushConfig();
  if (req.method === 'GET') return reply(200, { publicKey: config?.publicKey || null });
  if (!['POST', 'DELETE'].includes(req.method)) return reply(405, { error: 'Not allowed' });
  if (!config) return reply(503, { error: 'Not set up' });

  let body;
  try {
    body = await readBody(req);
  } catch {
    return reply(400, { error: 'Bad request' });
  }
  if (!validEndpoint(body?.endpoint)) return reply(400, { error: 'Bad request' });

  try {
    if (req.method === 'DELETE') {
      await removeSubscription(config, body.endpoint);
    } else {
      if (!validKey(body.keys?.p256dh) || !validKey(body.keys?.auth)) return reply(400, { error: 'Bad request' });
      await saveSubscription(config, {
        endpoint: body.endpoint,
        p256dh: body.keys.p256dh,
        auth: body.keys.auth,
        chefs: body.chefs !== false,
        popular: body.popular !== false,
        updated_at: new Date().toISOString(),
      });
    }
    return reply(200, { ok: true });
  } catch {
    return reply(502, { error: 'Could not save' });
  }
}
