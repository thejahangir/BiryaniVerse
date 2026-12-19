// Phones that asked for notifications, kept in Supabase (see supabase/schema.sql).
// Uses the secret key, so this file must never be imported by the app itself.

const env = (name) => (process.env[name] || '').trim();

export function pushConfig() {
  const url = env('VITE_SUPABASE_URL').replace(/\/+$/, '');
  const secretKey = env('SUPABASE_SECRET_KEY');
  const publicKey = env('VAPID_PUBLIC_KEY');
  const privateKey = env('VAPID_PRIVATE_KEY');
  return url && secretKey && publicKey && privateKey ? { url, secretKey, publicKey, privateKey } : null;
}

async function request(config, path, { method = 'GET', body, prefer } = {}) {
  const res = await fetch(`${config.url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: config.secretKey,
      // Older keys (eyJ…) also go here; new ones (sb_secret_…) must not
      ...(config.secretKey.startsWith('eyJ') ? { Authorization: `Bearer ${config.secretKey}` } : {}),
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Supabase HTTP ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const saveSubscription = (config, row) =>
  request(config, 'push_subscriptions?on_conflict=endpoint', {
    method: 'POST',
    body: row,
    prefer: 'resolution=merge-duplicates,return=minimal',
  });

export const removeSubscription = (config, endpoint) =>
  request(config, `push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: 'DELETE' });

export async function listSubscriptions(config) {
  const PAGE = 1000;
  const all = [];
  for (;;) {
    const rows = await request(
      config,
      `push_subscriptions?select=endpoint,p256dh,auth,chefs,popular&order=endpoint&limit=${PAGE}&offset=${all.length}`
    );
    all.push(...rows);
    if (rows.length < PAGE) return all;
  }
}

/** Notes these videos as announced. Returns only the ids that were not announced before. */
export async function claimVideos(config, ids) {
  if (!ids.length) return [];
  const rows = await request(config, 'announced_videos?on_conflict=video_id', {
    method: 'POST',
    body: ids.map((id) => ({ video_id: id })),
    prefer: 'resolution=ignore-duplicates,return=representation',
  });
  return (rows || []).map((r) => r.video_id);
}
