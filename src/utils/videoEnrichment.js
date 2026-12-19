import { conceptsIn, mentionsBiryani, plainDescription } from './biryaniWords.js';

export const CATEGORIES = [
  'All',
  'Regional Styles',
  'Cooking Techniques',
  'Street Food & Reviews',
  'Documentaries',
];

// Display names for categories (the values stay the same in URLs/data)
export const CATEGORY_LABELS = {
  All: 'All',
  Recipes: 'Recipes',
  'Regional Styles': 'Regions',
  'Cooking Techniques': 'Tips',
  'Street Food & Reviews': 'Shops',
  Documentaries: 'Stories',
};
export const categoryLabel = (c) => CATEGORY_LABELS[c] || c;

// Display names for topic chips
const TOPIC_LABELS = {
  'Trending 500K+': 'Popular',
  'Veg / Kathal': 'Veg / Jackfruit',
  'Kachchi Dum': 'Raw meat dum',
};
export const topicLabel = (t) => TOPIC_LABELS[t] || t;

export const TOPIC_PILLS = [
  'Hyderabadi',
  'Lucknowi',
  'Kolkata',
  'Donne',
  'Malabar',
  'Veg / Kathal',
  'Kachchi Dum',
  'Trending 500K+',
];

export const PROTEIN_FILTERS = [
  'All',
  'Chicken',
  'Mutton',
  'Vegetarian / Jackfruit',
  'Beef / Buff',
  'Seafood',
  'Egg',
];

export const LANGUAGE_FILTERS = [
  'All',
  'Hindi',
  'English',
  'Tamil / Malayalam',
  'Telugu',
  'Kannada',
  'Bengali',
  'Urdu',
];

export const DURATION_FILTERS = [
  { id: 'all', label: 'Any length' },
  { id: 'quick', label: 'Short (under 10 min)' },
  { id: 'standard', label: 'Medium (10–30 min)' },
  { id: 'masterclass', label: 'Long (30 min+)' },
];

/** A title that teaches cooking, even if it names a restaurant ("Bawarchi style biryani recipe"). */
export function isRecipeTitle(title = '') {
  return (
    /\b(recipe|recipes|how to (make|cook)|at home|homemade|(restaurant|hotel|street|bawarchi)[ -]style)\b/i.test(title) ||
    /रेसिपी|बनाने|बनाएं|घर पर/.test(title)
  );
}

/** A title about how to cook better, not just one recipe. */
export function isTipsTitle(title = '') {
  return /\b(tips?|tricks?|techniques?|masterclass|mistakes?|secrets?|hacks?|guide|science|perfect(ly)?|birista|fried onions?|biryani masala|rice for biryani|layering|step[- ]by[- ]step|how to (boil|layer|seal|soak|fry))\b|टिप्स|गलति|राज़|सीक्रेट|परफेक्ट/i.test(title);
}

export function detectCategory(title = '', description = '', channel = '') {
  if (isRecipeTitle(title)) return isTipsTitle(title) ? 'Cooking Techniques' : 'Recipes';

  // Judge by the title and channel. Descriptions mention "restaurant" or
  // "history" in almost every recipe.
  const text = `${title} ${channel}`.toLowerCase();
  if (
    /\b(documentary|history|raja rasoi|explained|origins?|century|invented|story|legacy)\b|इतिहास|کہانی/.test(text) ||
    /\bdocumentary\b/i.test(plainDescription(description))
  ) {
    return 'Documentaries';
  }
  if (/\b(street food|food (tour|trail|vlog|review)|foodie|hotel|restaurant|dhaba|reviews?|tasting|hunt|trying|factory|outlet|overrated|famous)\b/.test(text)) {
    return 'Street Food & Reviews';
  }
  if (isTipsTitle(title)) return 'Cooking Techniques';
  if (/\b(styles|regional|across india|battle of|difference between|\d+ famous|types of biryani)\b/.test(text)) {
    return 'Regional Styles';
  }
  return 'Recipes';
}

const REGION_LABELS = ['Hyderabadi', 'Lucknowi', 'Kolkata', 'Malabar', 'Donne', 'Ambur / Dindigul', 'Mughlai'];

/** Labels named in the title; if none, the first one named in the description. */
function labelsFrom(title, description, key) {
  const pick = (text) => [...new Set(conceptsIn(text).map((c) => c[key]).filter(Boolean))];
  const inTitle = pick(title);
  return inTitle.length ? inTitle : pick(plainDescription(description)).slice(0, 1);
}
export const detectRegions = (title = '', description = '') =>
  labelsFrom(title, description, 'region').filter((r) => REGION_LABELS.includes(r));
export const detectProteins = (title = '', description = '') => labelsFrom(title, description, 'protein');

/** The language spoken, or '' when the title gives no clue. */
export function detectLanguage(title = '', channel = '') {
  const text = `${title} ${channel}`.toLowerCase();
  const named = text.match(/\b(hindi|english|tamil|malayalam|telugu|kannada|bengali|bangla|urdu)\b/)?.[1];
  if (named) {
    if (named === 'tamil' || named === 'malayalam') return 'Tamil / Malayalam';
    if (named === 'bangla') return 'Bengali';
    return named[0].toUpperCase() + named.slice(1);
  }
  if (/[\u0B80-\u0BFF\u0D00-\u0D7F]/.test(title)) return 'Tamil / Malayalam';
  if (/[\u0C00-\u0C7F]/.test(title)) return 'Telugu';
  if (/[\u0C80-\u0CFF]/.test(title)) return 'Kannada';
  if (/[\u0980-\u09FF]/.test(title)) return 'Bengali';
  if (/[\u0600-\u06FF]/.test(title)) return 'Urdu';
  if (/बिर्याणी|कोळंबी|मटण|अंड्या/.test(title)) return ''; // Marathi: no filter for it
  if (/[\u0900-\u097F]/.test(title)) return 'Hindi';
  if (/\b(village cooking|chennai|madras|kannur)\b/.test(text)) return 'Tamil / Malayalam';
  if (/\b(food fusion|baba food|ruby ka kitchen|ijaz ansari)\b/.test(text)) return 'Urdu';
  if (/\b(ranveer brar|kunal kapur|your food lab|sanjyot|kabita|bharatzkitchen|sanjeev kapoor|pankaj bhadouria)\b/.test(text)) {
    return 'Hindi';
  }
  return '';
}

/** False for things YouTube slips in that are not about biryani. */
export const isAboutBiryani = (video) =>
  mentionsBiryani(`${video.title || ''} ${plainDescription(video.description)}`);

export function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${mins}:${pad(secs)}`;
}

export function formatViewCount(views = 0) {
  if (!views || views < 0) return 'New';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, '')}M views`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K views`;
  return `${views} views`;
}

/** Same channel and same title words: a re-upload. Two chefs may share a title. */
export function getUploadKey(video) {
  const words = (text) => (String(text || '').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).join(' ');
  return `${words(video.channel)}|${words(video.title)}`;
}

export function enrichVideoRecord(raw) {
  const category = raw.category || detectCategory(raw.title, raw.description, raw.channel);
  // A food tour's description names many meats; only trust its title
  const isRecipe = category === 'Recipes' || category === 'Cooking Techniques';
  const regions = raw.region
    ? raw.region === 'Other' ? [] : [raw.region]
    : detectRegions(raw.title, raw.description);
  const proteins = raw.protein ? [raw.protein] : detectProteins(raw.title, isRecipe ? raw.description : '');
  const language = raw.language || detectLanguage(raw.title, raw.channel);
  const durationSeconds = Number(raw.durationSeconds) || 0;
  const viewCount = Number(raw.viewCount ?? raw.views) || 0;

  return {
    ...raw,
    category,
    // Every label the video fits; `region` and `protein` are the main ones shown
    regions,
    proteins,
    region: regions[0] || 'Other',
    protein: proteins[0] || '',
    language,
    durationSeconds,
    durationFormatted: raw.durationFormatted || formatDuration(durationSeconds),
    views: viewCount,
    viewCount,
    viewsFormatted: formatViewCount(viewCount),
    isViral: viewCount >= 1_000_000,
    isTrending: viewCount >= 500_000,
    thumbnail: raw.thumbnail || `https://i.ytimg.com/vi/${raw.id}/hqdefault.jpg`,
  };
}
