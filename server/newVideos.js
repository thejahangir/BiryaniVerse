// Finds biryani videos worth telling people about:
// - 'chef': a famous chef just added one
// - 'popular': a new one that many people are watching
import { mentionsBiryani } from '../src/utils/biryaniWords.js';
import { FAMOUS_CHEFS } from './famousChefs.js';
import { fetchYoutubeSearchPage } from './youtubeSearch.js';

const DAY_MS = 86_400_000;
const KEEP_DAYS = { chef: 30, popular: 14 };
const MIN_VIEWS = 50_000;
const MIN_VIEWS_PER_DAY = 15_000;
const MIN_SECONDS = 120; // no Shorts
const MAX_SECONDS = 3 * 3600;
const MAX_ITEMS = 20;

const chefById = new Map(FAMOUS_CHEFS.map((c) => [c.id, c.name]));

// "Biryani" also draws comedy, stories and eating contests; those are not for cooks
const COOKING =
  /\b(recipes?|how to|making|make|cook(ing|ed)?|dum|masala|style|restaurant|hotel|street food|factory|kgs?|famous|secret|tips?|homemade|shaadi|degh?i?|kitchen|pakki|kacc?h?i|yakhni|traditional)\b|रेसिपी|बनाने|बनाएं|तरीका|செய்வது|செய்முறை|தயாரி|రెసిపీ|తయారీ|റെസിപ്പി|ತಯಾರಿ|রেসিপি|রান্না|ترکیب|بنانے/i;
const NOT_COOKING =
  /\b(kahani|story|stories|moral|cartoon|comedy|prank|reaction|husband|wife|saas|bahu|daughters?|challenge|mukbang|asmr|eating|eat|vs|song|episode|ep|serial|trailer|vlogs?|react|game|toys?|kids|live)\b|कहानी|बहू|सास|चैलेंज|கதை|సవాల్|కథ|গল্প|کہانی/i;

const decodeXml = (s = '') =>
  s.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" })[e]);

/** Latest uploads of one channel, from YouTube's public feed. Empty when it fails. */
async function fetchChannel({ id }) {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return xml
      .split('<entry>')
      .slice(1)
      .filter((e) => !e.includes('/shorts/'))
      .map((e) => {
        const pick = (re) => decodeXml(e.match(re)?.[1]);
        return {
          id: pick(/<yt:videoId>([\w-]+)</),
          title: pick(/<title>([^<]*)</),
          channel: pick(/<name>([^<]*)</),
          channelId: id,
          description: pick(/<media:description>([^<]*)</).slice(0, 600),
          viewCount: Number(pick(/views="(\d+)"/)) || 0,
          publishedAt: Date.parse(pick(/<published>([^<]+)</)) || 0,
          durationSeconds: 0, // the feed does not say
        };
      })
      .filter((v) => v.id);
  } catch {
    return [];
  }
}

const search = (query, options) => fetchYoutubeSearchPage(query, 1, options).catch(() => []);

const ageDays = (v) => Math.max(0.5, (Date.now() - v.publishedAt) / DAY_MS);

function isGettingPopular(v) {
  return (
    v.durationSeconds >= MIN_SECONDS &&
    v.viewCount >= MIN_VIEWS &&
    v.viewCount / ageDays(v) >= MIN_VIEWS_PER_DAY &&
    COOKING.test(v.title) &&
    !NOT_COOKING.test(v.title)
  );
}

/** Newest first. Each video has `reason` ('chef' or 'popular') and `chef` (the name, or ''). */
export async function findNewVideos() {
  const [channels, ...searches] = await Promise.all([
    Promise.all(FAMOUS_CHEFS.map(fetchChannel)),
    search('biryani', { uploaded: 'week', order: 'views' }),
    search('biryani recipe', { uploaded: 'week', order: 'views' }),
    search('biryani recipe', { uploaded: 'week' }),
    search('biryani recipe', { uploaded: 'month', order: 'views' }),
    search('बिरयानी रेसिपी', { uploaded: 'week', order: 'views' }),
    search('chef biryani', { uploaded: 'month' }),
  ]);

  const byId = new Map();
  for (const v of searches.flat()) if (!/^streamed/i.test(v.publishedText || '')) byId.set(v.id, v);
  // Channel feeds know the exact date; search knows the length
  for (const v of channels.flat()) {
    const known = byId.get(v.id);
    byId.set(v.id, known ? { ...v, ...known, publishedAt: v.publishedAt } : v);
  }

  const picked = [];
  for (const v of byId.values()) {
    if (!v.publishedAt || !mentionsBiryani(v.title)) continue;
    if (v.durationSeconds && (v.durationSeconds < MIN_SECONDS || v.durationSeconds > MAX_SECONDS)) continue;
    const chef = chefById.get(v.channelId) || '';
    const reason = chef ? 'chef' : isGettingPopular(v) ? 'popular' : '';
    if (!reason || ageDays(v) > KEEP_DAYS[reason]) continue;
    picked.push({ ...v, reason, chef });
  }
  picked.sort((a, b) => b.publishedAt - a.publishedAt);

  const items = picked.slice(0, MAX_ITEMS);
  // Look up the length of chef videos that search did not bring
  await Promise.all(
    items
      .filter((v) => !v.durationSeconds)
      .map(async (v) => {
        const hit = (await search(`${v.title} ${v.channel}`, {})).find((x) => x.id === v.id);
        if (hit) v.durationSeconds = hit.durationSeconds;
      })
  );
  return { items, reachedYoutube: byId.size > 0 };
}
