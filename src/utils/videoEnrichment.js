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

export function detectCategory(title = '', description = '', channel = '') {
  const text = `${title} ${description} ${channel}`.toLowerCase();

  if (isRecipeTitle(title)) {
    return /\b(technique|masterclass|tips|mistakes)\b/i.test(title) ? 'Cooking Techniques' : 'Recipes';
  }

  if (
    /\b(documentary|history|raja rasoi|eater|bbc|explained|origins|century|heritage film|story of)\b/.test(
      text
    )
  ) {
    return 'Documentaries';
  }
  if (
    /\b(street food|food tour|zakaria|bawarchi|hotel|restaurant|review|tasting|hunt|matia mahal|outlet|eating)\b/.test(
      text
    )
  ) {
    return 'Street Food & Reviews';
  }
  if (
    /\b(technique|masterclass|secret|tips|how to|kachchi vs|birista|parboil|rice ratio|dum seal|science|mistakes)\b/.test(
      text
    )
  ) {
    return 'Cooking Techniques';
  }
  if (
    /\b(styles|regional|across india|battle of|difference between|8 famous|types of biryani)\b/.test(
      text
    )
  ) {
    return 'Regional Styles';
  }
  return 'Recipes';
}

export function detectRegion(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (/\b(hyderabad|hyderabadi|nizami|kachchi|kache gosht|bawarchi|charminar)\b/.test(text)) {
    return 'Hyderabadi';
  }
  if (/\b(lucknow|lucknowi|awadhi|awadh|pukki|yakhni|idris)\b/.test(text)) {
    return 'Lucknowi';
  }
  if (/\b(kolkata|calcutta|bengali|aloo.*biryani|bong eats|arsalan|zakaria)\b/.test(text)) {
    return 'Kolkata';
  }
  if (/\b(malabar|thalassery|kerala|kozhikode|kaima|jeerakasala|chemmeen)\b/.test(text)) {
    return 'Malabar';
  }
  if (/\b(donne|bangalore|bengaluru|military hotel|shivaji)\b/.test(text)) {
    return 'Donne';
  }
  if (/\b(ambur|dindigul|thalappakatti|vaniyambadi|seeraga samba)\b/.test(text)) {
    return 'Ambur / Dindigul';
  }
  if (/\b(mughlai|delhi|purani dilli|jama masjid|moradabadi|bohri|sindhi)\b/.test(text)) {
    return 'Mughlai';
  }
  return 'Other';
}

export function detectProtein(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (/\b(prawn|shrimp|fish|seafood|chemmeen|pomfret|crab)\b/.test(text)) {
    return 'Seafood';
  }
  if (/\b(beef|buff|erachi|kalyani|bade)\b/.test(text)) {
    return 'Beef / Buff';
  }
  if (/\b(egg|anda|muttai)\b/.test(text)) {
    return 'Egg';
  }
  if (/\b(veg|vegetable|paneer|kathal|jackfruit|mushroom|soya|subz|tahari)\b/.test(text)) {
    return 'Vegetarian / Jackfruit';
  }
  if (/\b(mutton|gosht|lamb|goat|keema|kheema|nalli)\b/.test(text)) {
    return 'Mutton';
  }
  return 'Chicken';
}

export function detectLanguage(title = '', channel = '') {
  const text = `${title} ${channel}`.toLowerCase();
  if (/[\u0900-\u097F]/.test(title) || /\b(hindi|चिकन|मटन|बिरयानी|रेसिपी|दम)\b/.test(text)) {
    return 'Hindi';
  }
  if (
    /[\u0B80-\u0BFF\u0D00-\u0D7F]/.test(title) ||
    /\b(tamil|malayalam|village cooking|chettinad|thalassery|dindigul|kozhikode)\b/.test(text)
  ) {
    return 'Tamil / Malayalam';
  }
  if (/\b(urdu|karachi|lahore|sindhi|food fusion|baba food|ruby ka kitchen)\b/.test(text)) {
    return 'Urdu';
  }
  if (/\b(ranveer brar|kunal kapur|your food lab|sanjyot|kabita|bharatzkitchen)\b/.test(text)) {
    return 'Hindi';
  }
  return 'English';
}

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

/**
 * Normalizes a title into core tokens so near-identical re-uploads are deduplicated.
 */
export function getNormalizedTitleKey(title = '') {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\b(recipe|authentic|homemade|easy|best|how to make|style|special|video)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 6)
    .join(' ');
}

export function enrichVideoRecord(raw) {
  const category = raw.category || detectCategory(raw.title, raw.description, raw.channel);
  const region = raw.region || detectRegion(raw.title, raw.description);
  const protein = raw.protein || detectProtein(raw.title, raw.description);
  const language = raw.language || detectLanguage(raw.title, raw.channel);
  const durationSeconds = Number(raw.durationSeconds) || 0;
  const viewCount = Number(raw.viewCount ?? raw.views) || 0;

  return {
    ...raw,
    category,
    region,
    protein,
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
