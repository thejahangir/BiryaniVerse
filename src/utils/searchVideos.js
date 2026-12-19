// Decides whether a video answers a search, and how well.

import { conceptOf, fold, isClose, isIndianScript, parseQuery, plainDescription, splitWords } from './biryaniWords';

// A search for these is answered by the meat label alone; "paneer" needs the word itself
const WHOLE_LABEL = new Set(['chicken', 'mutton', 'veg', 'beef', 'egg', 'seafood']);

const WEIGHT = { title: 10, channel: 9, label: 8, description: 3 };

const indexCache = new WeakMap();
function indexOf(video) {
  let idx = indexCache.get(video);
  if (!idx) {
    const read = (text) => splitWords(text).map((word) => ({ folded: fold(word), concept: conceptOf(word) }));
    idx = {
      title: read(video.title),
      channel: read(video.channel),
      label: read(video.language),
      description: read(plainDescription(video.description)),
      phrase: splitWords(video.title).map(fold).join(' '),
      script: isIndianScript(video.title),
    };
    indexCache.set(video, idx);
  }
  return idx;
}

/** 1 = same word or same idea, 0.9 = start of the word, 0.7 = small typo, 0 = no. */
function wordMatch(term, word) {
  if (term.concept) return term.concept === word.concept ? 1 : 0;
  if (term.folded === word.folded) return 1;
  const n = term.folded.length;
  if (n >= 3 && word.folded.startsWith(term.folded)) return 0.9;
  if (n >= 5 && term.folded[0] === word.folded[0] && isClose(term.folded, word.folded, n >= 8 ? 2 : 1)) return 0.7;
  return 0;
}

function termScore(term, idx) {
  let best = 0;
  for (const field of Object.keys(WEIGHT)) {
    for (const word of idx[field]) {
      const s = wordMatch(term, word) * WEIGHT[field];
      if (s > best) best = s;
    }
  }
  return best;
}

/** What the video is labelled as, for an idea that is a meat or a region. */
function labelAnswer(concept, video) {
  if (concept?.protein && video.proteins?.length) {
    if (!video.proteins.includes(concept.protein)) return 'no';
    return WHOLE_LABEL.has(concept.id) ? 'yes' : 'maybe';
  }
  if (concept?.region && video.regions?.length) {
    if (!video.regions.includes(concept.region)) return 'no';
    return concept.id === concept.region.toLowerCase() ? 'yes' : 'maybe';
  }
  return 'unknown';
}

/**
 * How well a video answers the search words: null when it does not, otherwise a
 * number (higher is better). `terms` come from parseQuery().
 */
export function scoreVideo(video, terms, query = '') {
  if (terms.length === 0) return 0;
  const idx = indexOf(video);
  const live = video.source === 'youtube-live';
  let total = 0;
  let missed = 0;

  for (const term of terms) {
    let s = termScore(term, idx);
    const label = labelAnswer(term.concept, video);
    if (label === 'no' && s < WEIGHT.channel) return null; // asked for prawn, this is chicken
    if (label === 'yes') s = Math.max(s, WEIGHT.label);
    if (s === 0) {
      // YouTube found it for these words and its title is in an Indian script
      const unreadable = live && idx.script && label !== 'no' && Boolean(term.concept);
      if (!unreadable) missed += 1;
    }
    total += s;
  }

  if (missed > 0 && (!live || (terms.length - missed) / terms.length < 0.66)) return null;
  const phrase = splitWords(query).map(fold).join(' ');
  const bonus = terms.length > 1 && phrase && idx.phrase.includes(phrase) ? 3 : 0;
  return total / terms.length + bonus - missed * 4;
}

/** The search names a side dish (salan, raita) and the video is about it. */
export function isAskedDish(video, text) {
  const dishes = parseQuery(text).filter((t) => t.concept?.dish);
  return dishes.length > 0 && dishes.some((t) => termScore(t, indexOf(video)) > 0);
}

/** Does the video's title, channel or description contain this text's idea? */
export function matchesText(video, text) {
  return scoreVideo(video, parseQuery(text), text) !== null;
}

export { parseQuery };
