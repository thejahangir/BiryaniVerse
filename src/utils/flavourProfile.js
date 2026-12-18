// Flavour profile per video: five 1–5 scores derived from the detected
// style, with small nudges from words in the title and description.

import { getRecipeProfile } from '../data/culinaryCompanion';

export const FLAVOUR_AXES = [
  { key: 'heat', label: 'Spicy' },
  { key: 'richness', label: 'Rich' },
  { key: 'tang', label: 'Sour' },
  { key: 'aroma', label: 'Fragrant' },
  { key: 'spice', label: 'Masala' },
];

const STYLE_BASE = {
  hyderabadi: { heat: 4, richness: 4, tang: 3, aroma: 4, spice: 4 },
  lucknowi: { heat: 2, richness: 4, tang: 1, aroma: 5, spice: 2 },
  kolkata: { heat: 1, richness: 3, tang: 1, aroma: 4, spice: 2 },
  mughlai: { heat: 3, richness: 5, tang: 2, aroma: 4, spice: 3 },
  malabar: { heat: 2, richness: 4, tang: 2, aroma: 4, spice: 3 },
  donne: { heat: 4, richness: 2, tang: 2, aroma: 4, spice: 3 },
  ambur: { heat: 4, richness: 2, tang: 3, aroma: 2, spice: 3 },
  dindigul: { heat: 4, richness: 3, tang: 3, aroma: 3, spice: 5 },
  matka: { heat: 3, richness: 3, tang: 2, aroma: 3, spice: 4 },
  kathal: { heat: 3, richness: 3, tang: 2, aroma: 3, spice: 3 },
  subz: { heat: 2, richness: 3, tang: 2, aroma: 3, spice: 3 },
};

const clamp = (n) => Math.max(1, Math.min(5, n));
const cache = new Map();

export function getFlavourProfile(video) {
  if (!video) return STYLE_BASE.hyderabadi;
  const key = video.id || video.title;
  if (key && cache.has(key)) return cache.get(key);

  const { style, kind } = getRecipeProfile(video);
  const p = { ...(STYLE_BASE[style] || STYLE_BASE.hyderabadi) };
  const text = `${video.title || ''} ${video.description || ''}`.toLowerCase();

  if (/\b(spicy|fiery|mirchi|hot|guntur|green chilli|chilli chicken)\b/.test(text)) p.heat += 1;
  if (/\b(mild|kids|less spicy|no chilli|not spicy)\b/.test(text)) p.heat -= 1;
  if (kind === 'mutton' || kind === 'beef') p.richness += 1;
  if (kind === 'seafood' || kind === 'subz') p.richness -= 1;
  if (/\b(lemon|tamarind|tomato|sour curd|thakkali)\b/.test(text)) p.tang += 1;
  if (/\b(kewra|rose|ittar|attar|saffron|zafrani)\b/.test(text)) p.aroma += 1;
  if (/\b(pepper|garam masala|black stone|kalpasi|potli)\b/.test(text)) p.spice += 1;

  const result = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, clamp(v)]));
  if (key) cache.set(key, result);
  return result;
}

/** Heat 2 or less counts as mild. */
export function isMild(video) {
  return getFlavourProfile(video).heat <= 2;
}

export function averageProfile(videos) {
  if (!videos.length) return null;
  const sum = { heat: 0, richness: 0, tang: 0, aroma: 0, spice: 0 };
  videos.forEach((v) => {
    const p = getFlavourProfile(v);
    Object.keys(sum).forEach((k) => {
      sum[k] += p[k];
    });
  });
  return Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / videos.length]));
}

export function describeHeat(heat) {
  if (heat <= 2) return 'Mild';
  if (heat === 3) return 'Medium spicy';
  return 'Spicy';
}
