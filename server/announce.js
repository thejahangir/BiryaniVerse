import { sendNotification } from 'web-push';
import { findNewVideos } from './newVideos.js';
import { claimVideos, listSubscriptions, removeSubscription } from './pushStore.js';

const DAY_MS = 86_400_000;
const FRESH_DAYS = { chef: 4, popular: 8 };
const AT_ONCE = 50;

/** 691219 -> "6.9 lakh", 77323 -> "77 thousand" */
export function plainViews(n) {
  if (n >= 100_000) return `${(n / 100_000).toFixed(1).replace(/\.0$/, '')} lakh`;
  return `${Math.round(n / 1000)} thousand`;
}

function timeAgo(ms) {
  const days = Math.round((Date.now() - ms) / DAY_MS);
  return days <= 1 ? '1 day' : `${days} days`;
}

/** One message for the best video; the rest are only counted. Null when nothing fits. */
export function messageFor(videos, { chefs, popular }) {
  const fits = videos.filter((v) => (v.reason === 'chef' ? chefs : popular));
  if (!fits.length) return null;
  const speed = (v) => v.viewCount / Math.max(1, (Date.now() - v.publishedAt) / DAY_MS);
  const [best] = [...fits].sort((a, b) => (a.reason !== b.reason ? (a.reason === 'chef' ? -1 : 1) : speed(b) - speed(a)));
  const more = fits.length - 1;
  return {
    title:
      best.reason === 'chef' ? `New biryani video from ${best.chef}` : `${plainViews(best.viewCount)} views in ${timeAgo(best.publishedAt)}`,
    body: best.title + (more ? `\n+ ${more} more new ${more === 1 ? 'video' : 'videos'}` : ''),
    image: `https://i.ytimg.com/vi/${best.id}/hqdefault.jpg`,
    videoId: best.id,
    count: fits.length,
  };
}

/** Tells every phone about new videos, at most one message each. */
export async function announceNewVideos(config, send = sendNotification) {
  const phones = await listSubscriptions(config);
  if (!phones.length) return { phones: 0 };

  const { items } = await findNewVideos();
  const fresh = items.filter((v) => Date.now() - v.publishedAt < FRESH_DAYS[v.reason] * DAY_MS);
  const unannounced = new Set(await claimVideos(config, fresh.map((v) => v.id)));
  const videos = fresh.filter((v) => unannounced.has(v.id));

  // Any https address will do here; push services use it to reach the sender
  const vapidDetails = { subject: 'https://biryaniverse.shop', publicKey: config.publicKey, privateKey: config.privateKey };
  const result = { phones: phones.length, videos: videos.length, sent: 0, gone: 0, failed: 0 };
  for (let i = 0; i < phones.length; i += AT_ONCE) {
    await Promise.all(
      phones.slice(i, i + AT_ONCE).map(async (p) => {
        const message = messageFor(videos, p);
        if (!message) return;
        try {
          await send(
            { endpoint: p.endpoint, keys: { p256dh: p.p256dh, auth: p.auth } },
            JSON.stringify(message),
            { vapidDetails, TTL: 12 * 3600, topic: 'new-videos', timeout: 8000 }
          );
          result.sent += 1;
        } catch (err) {
          // 404 and 410: the app was removed or notifications were switched off
          if (err.statusCode === 404 || err.statusCode === 410) {
            result.gone += 1;
            await removeSubscription(config, p.endpoint).catch(() => {});
          } else {
            result.failed += 1;
          }
        }
      })
    );
  }
  return result;
}
