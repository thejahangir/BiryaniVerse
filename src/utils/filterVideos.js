// Client-side feed filtering & sorting, shared by the feed and the empty
// state (which re-runs it with one filter removed to suggest a fix).

import { getOccasion } from '../data/occasions';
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

function matchesTopic(video, topic) {
  if (!topic) return true;
  if (topic === 'Trending 500K+') return Boolean(video.isTrending);
  if (topic === 'Veg / Kathal') return video.protein === 'Vegetarian / Jackfruit';
  if (topic === 'Kachchi Dum') return /kachchi|dum/i.test(`${video.title} ${video.description}`);
  const topicLower = topic.toLowerCase();
  return (
    video.region.toLowerCase() === topicLower ||
    `${video.title} ${video.description}`.toLowerCase().includes(topicLower)
  );
}

function matchesDuration(video, duration) {
  if (duration === 'quick') return video.durationSeconds < 600;
  if (duration === 'standard') return video.durationSeconds >= 600 && video.durationSeconds <= 1800;
  if (duration === 'masterclass') return video.durationSeconds > 1800;
  return true;
}

/**
 * @param {object[]} videos
 * @param {{category, topic, protein, language, duration, chef, search, sort, mild, cookTime, taste, collection}} f
 */
export function filterAndSortVideos(videos, f) {
  const q = (f.search || '').trim().toLowerCase();
  const occasion = f.collection ? getOccasion(f.collection) : null;

  const matched = videos.filter((video) => {
    if (f.category === 'Regional Styles') {
      if (video.category !== 'Regional Styles' && video.region === 'Other') return false;
    } else if (f.category && f.category !== 'All' && video.category !== f.category) {
      return false;
    }
    if (!matchesTopic(video, f.topic)) return false;
    if (f.protein && f.protein !== 'All' && video.protein !== f.protein) return false;
    if (f.language && f.language !== 'All' && video.language !== f.language) return false;
    if (!matchesDuration(video, f.duration)) return false;
    if (f.chef && video.channel.toLowerCase() !== f.chef.toLowerCase()) return false;
    if (f.mild && !isMild(video)) return false;
    if (!matchesCooking(video, f.cookTime, f.taste)) return false;
    if (occasion && !occasion.match(video)) return false;
    if (q) {
      const haystack =
        `${video.title} ${video.channel} ${video.region} ${video.protein} ${video.category} ${video.language} ${video.description}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return [...matched].sort((a, b) => {
    if (f.sort === 'views') return b.views - a.views;
    if (f.sort === 'duration') return b.durationSeconds - a.durationSeconds;
    return b.publishedAt - a.publishedAt;
  });
}

/**
 * For an empty result, list each active filter with how many videos would
 * show if only that filter were removed, best fix first.
 */
export function suggestFilterRemovals(videos, f) {
  const candidates = [
    f.search?.trim() && { key: 'search', label: `“${f.search.trim()}”`, patch: { search: '' } },
    f.topic && { key: 'topic', label: f.topic === 'Trending 500K+' ? 'Trending' : f.topic, patch: { topic: '' } },
    f.protein !== 'All' && { key: 'protein', label: f.protein, patch: { protein: 'All' } },
    f.duration !== 'all' && { key: 'duration', label: DURATION_LABELS[f.duration] || f.duration, patch: { duration: 'all' } },
    f.language !== 'All' && { key: 'language', label: f.language, patch: { language: 'All' } },
    f.chef && { key: 'chef', label: `Chef: ${f.chef}`, patch: { chef: '' } },
    f.mild && { key: 'mild', label: 'Mild only', patch: { mild: false } },
    f.cookTime && { key: 'cookTime', label: cookTimeLabel(f.cookTime), patch: { cookTime: '' } },
    f.taste && { key: 'taste', label: tasteLabel(f.taste), patch: { taste: '' } },
    f.collection && { key: 'collection', label: getOccasion(f.collection)?.title || f.collection, patch: { collection: '' } },
    f.category !== 'All' && { key: 'category', label: f.category, patch: { category: 'All' } },
  ].filter(Boolean);

  return candidates
    .map((c) => ({ ...c, count: filterAndSortVideos(videos, { ...f, ...c.patch }).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
}
