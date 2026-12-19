// Client-side feed filtering & sorting, shared by the feed and the empty
// state (which re-runs it with one filter removed to suggest a fix).

import { getOccasion } from '../data/occasions';
import { isIndianScript } from './biryaniWords';
import { matchesText, parseQuery, scoreVideo } from './searchVideos';
import { categoryLabel, topicLabel } from './videoEnrichment';
import { getCookPlan } from '../data/cookPlan';
import { describeHeat, getFlavourProfile, isMild } from './flavourProfile';

// "I have … and I like it …" (components/AskForBiryani). Times are the whole
// job, from first step to serving; our recipes take about 1½ to 5½ hours.
export const COOK_TIME_OPTIONS = [
  { value: '120', label: '2 hours' },
  { value: '180', label: '3 hours' },
  { value: '240', label: '4 hours' },
  { value: 'any', label: 'no hurry' },
];
export const TASTE_OPTIONS = [
  { value: 'mild', label: 'mild', heat: 'Mild' },
  { value: 'medium', label: 'medium', heat: 'Medium spicy' },
  { value: 'spicy', label: 'spicy', heat: 'Spicy' },
  { value: 'any', label: 'any way' },
];

export function cookTimeLabel(value) {
  return value === 'any' ? 'Any cooking time' : `Ready in ${COOK_TIME_OPTIONS.find((o) => o.value === value)?.label || value}`;
}
export function tasteLabel(value) {
  return TASTE_OPTIONS.find((o) => o.value === value)?.heat || 'Any taste';
}

/** Recipe videos that fit the time (minutes) and spice level; 'any' or '' skips that check. */
export function matchesCooking(video, cookTime, taste) {
  if (!cookTime && !taste) return true;
  if (video.category !== 'Recipes' && video.category !== 'Cooking Techniques') return false;
  if (video.durationSeconds < 60) return false; // clips too short to cook from
  if (cookTime && cookTime !== 'any' && getCookPlan(video).totalMinutes > Number(cookTime)) return false;
  if (taste && taste !== 'any' && describeHeat(getFlavourProfile(video).heat) !== tasteLabel(taste)) return false;
  return true;
}

export const DURATION_LABELS = {
  quick: 'Under 10 min',
  standard: '10–30 min',
  masterclass: '30 min+',
};

const isLive = (video) => video.source === 'youtube-live';

/**
 * A filter passes when the video is labelled that way. A live result with no
 * label and a title in an Indian script passes too: YouTube was asked for it.
 */
function hasLabel(video, labels, wanted) {
  if (labels?.length) return labels.includes(wanted);
  return isLive(video) && isIndianScript(video.title);
}

function matchesTopic(video, topic) {
  if (!topic) return true;
  if (topic === 'Trending 500K+') return Boolean(video.isTrending);
  if (topic === 'Veg / Kathal') return hasLabel(video, video.proteins, 'Vegetarian / Jackfruit');
  if (video.regions?.includes(topic)) return true;
  return matchesText(video, topic === 'Kachchi Dum' ? 'kachchi' : topic);
}

/** Language is often unknown for live results; those were searched for in that language. */
function matchesLanguage(video, language) {
  if (!language || language === 'All') return true;
  return video.language ? video.language === language : isLive(video);
}

function matchesDuration(video, duration) {
  if (duration === 'quick') return video.durationSeconds < 600;
  if (duration === 'standard') return video.durationSeconds >= 600 && video.durationSeconds <= 1800;
  if (duration === 'masterclass') return video.durationSeconds > 1800;
  return true;
}

export const DEFAULT_SORT = 'best';
export const SORT_OPTIONS = [
  { value: 'best', label: 'Best match' },
  { value: 'latest', label: 'Newest first' },
  { value: 'views', label: 'Most watched' },
  { value: 'shortest', label: 'Shortest first' },
  { value: 'duration', label: 'Longest first' },
];

/** Small push for well-watched and recent videos; clips under a minute go last. */
function quality(video) {
  const years = video.publishedAt ? (Date.now() - video.publishedAt) / 31_536_000_000 : 5;
  return (
    Math.log10((video.views || 0) + 1) * 0.8 -
    Math.min(years, 8) * 0.15 -
    (video.durationSeconds < 60 ? 6 : 0)
  );
}

/**
 * @param {object[]} videos
 * @param {{category, topic, protein, language, duration, chef, search, sort, mild, cookTime, taste, collection}} f
 */
export function filterAndSortVideos(videos, f) {
  const query = (f.search || '').trim();
  const terms = parseQuery(query);
  const scores = new Map();
  const occasion = f.collection ? getOccasion(f.collection) : null;

  const matched = videos.filter((video) => {
    if (f.category === 'Regional Styles') {
      if (video.category !== 'Regional Styles' && video.region === 'Other') return false;
    } else if (f.category && f.category !== 'All' && video.category !== f.category) {
      return false;
    }
    if (!matchesTopic(video, f.topic)) return false;
    if (f.protein && f.protein !== 'All' && !hasLabel(video, video.proteins, f.protein)) return false;
    if (!matchesLanguage(video, f.language)) return false;
    if (!matchesDuration(video, f.duration)) return false;
    if (f.chef && video.channel.toLowerCase() !== f.chef.toLowerCase()) return false;
    if (f.mild && !isMild(video)) return false;
    if (!matchesCooking(video, f.cookTime, f.taste)) return false;
    if (occasion && !occasion.match(video)) return false;
    const score = scoreVideo(video, terms, query);
    if (score === null) return false;
    scores.set(video, score + quality(video));
    return true;
  });

  const best = (a, b) => scores.get(b) - scores.get(a) || b.views - a.views;
  return matched.sort((a, b) => {
    if (f.sort === 'latest') return (b.publishedAt || 0) - (a.publishedAt || 0) || best(a, b);
    if (f.sort === 'views') return b.views - a.views || best(a, b);
    if (f.sort === 'shortest') return a.durationSeconds - b.durationSeconds || best(a, b);
    if (f.sort === 'duration') return b.durationSeconds - a.durationSeconds || best(a, b);
    // Best match: later pages stay below earlier ones, so the list never jumps while scrolling
    return (a.feedPage || 1) - (b.feedPage || 1) || best(a, b);
  });
}

/**
 * For an empty result, list each active filter with how many videos would
 * show if only that filter were removed, best fix first.
 */
export function suggestFilterRemovals(videos, f) {
  const candidates = [
    f.search?.trim() && { key: 'search', label: `“${f.search.trim()}”`, patch: { search: '' } },
    f.topic && { key: 'topic', label: topicLabel(f.topic), patch: { topic: '' } },
    f.protein !== 'All' && { key: 'protein', label: f.protein, patch: { protein: 'All' } },
    f.duration !== 'all' && { key: 'duration', label: DURATION_LABELS[f.duration] || f.duration, patch: { duration: 'all' } },
    f.language !== 'All' && { key: 'language', label: f.language, patch: { language: 'All' } },
    f.chef && { key: 'chef', label: `Chef: ${f.chef}`, patch: { chef: '' } },
    f.mild && { key: 'mild', label: 'Mild only', patch: { mild: false } },
    f.cookTime && { key: 'cookTime', label: cookTimeLabel(f.cookTime), patch: { cookTime: '' } },
    f.taste && { key: 'taste', label: tasteLabel(f.taste), patch: { taste: '' } },
    f.collection && { key: 'collection', label: getOccasion(f.collection)?.title || f.collection, patch: { collection: '' } },
    f.category !== 'All' && { key: 'category', label: categoryLabel(f.category), patch: { category: 'All' } },
  ].filter(Boolean);

  const counted = candidates
    .map((c) => ({ ...c, count: filterAndSortVideos(videos, { ...f, ...c.patch }).length }))
    .sort((a, b) => b.count - a.count);
  const useful = counted.filter((c) => c.count > 0);
  if (useful.length > 0) return useful;
  // Only this search's videos are loaded, so 0 here may still find some on YouTube
  return counted.length > 1 ? counted.map((c) => ({ ...c, count: null })) : [];
}
