// The words people use for biryani: other spellings, Hindi and regional names,
// and small typing mistakes. Search, filters and video labels all read from
// here, so "anda", "egg" and "अंडा" all find the same videos.

/** Each entry is one idea. `words` are all the ways to write it. */
const CONCEPTS = [
  { id: 'biryani', words: ['biryani', 'biriyani', 'briyani', 'biriani', 'bryani', 'buryani', 'beryani', 'बिरयानी', 'बिर्याणी', 'बिरियानी', 'బిర్యాని', 'பிரியாணி', 'ബിരിയാണി', 'ಬಿರಿಯಾನಿ', 'বিরিয়ানি', 'بریانی', 'બિરયાની', 'ਬਿਰਯਾਨੀ'] },

  // Meat or veg
  { id: 'chicken', protein: 'Chicken', words: ['chicken', 'murgh', 'murg', 'murga', 'kozhi', 'kodi', 'चिकन', 'मुर्ग', 'చికెన్', 'కోడి', 'சிக்கன்', 'கோழி', 'ചിക്കൻ', 'ചിക്കന്', 'കോഴി', 'ಚಿಕನ್', 'চিকেন', 'چکن'] },
  { id: 'mutton', protein: 'Mutton', words: ['mutton', 'gosht', 'ghosht', 'gosh', 'goat', 'lamb', 'मटन', 'गोश्त', 'मटण', 'మటన్', 'மட்டன்', 'മട്ടൻ', 'ಮಟನ್', 'মটন', 'মাটন', 'خاصی', 'مٹن', 'گوشت'] },
  { id: 'veg', protein: 'Vegetarian / Jackfruit', words: ['veg', 'veggie', 'vegetable', 'vegetarian', 'subz', 'sabzi', 'sabji', 'tahari', 'tehri', 'वेज', 'सब्जी', 'వెజ్', 'வெஜ்', 'വെജ്', 'ವೆಜ್', 'ভেজ', 'নিরামিষ'] },
  { id: 'paneer', protein: 'Vegetarian / Jackfruit', words: ['paneer', 'पनीर', 'పన్నీర్', 'பன்னீர்', 'പനീർ', 'ಪನೀರ್', 'পনির'] },
  { id: 'mushroom', protein: 'Vegetarian / Jackfruit', words: ['mushroom', 'khumb', 'मशरूम', 'పుట్టగొడుగు', 'காளான்', 'കൂൺ'] },
  { id: 'soya', protein: 'Vegetarian / Jackfruit', words: ['soya', 'soyabean', 'सोया'] },
  { id: 'keema', protein: 'Mutton', words: ['keema', 'kheema', 'qeema', 'कीमा', 'కీమా'] },
  { id: 'nalli', protein: 'Mutton', words: ['nalli', 'नल्ली'] },
  { id: 'jackfruit', protein: 'Vegetarian / Jackfruit', words: ['jackfruit', 'kathal', 'कटहल'] },
  { id: 'beef', protein: 'Beef / Buff', words: ['beef', 'buff', 'erachi', 'kalyani', 'ബീഫ്', 'பீஃப்', 'বিফ', 'بیف'] },
  { id: 'prawn', protein: 'Seafood', words: ['prawn', 'shrimp', 'jhinga', 'chemmeen', 'kolambi', 'royyala', 'झींगा', 'कोळंबी', 'రొయ్యల', 'இறால்', 'ചെമ്മീൻ', 'ಸಿಗಡಿ', 'চিংড়ি'] },
  { id: 'fish', protein: 'Seafood', words: ['fish', 'machli', 'machhi', 'pomfret', 'surmai', 'मछली', 'చేప', 'மீன்', 'മീൻ', 'মাছ'] },
  { id: 'seafood', protein: 'Seafood', words: ['seafood'] },
  { id: 'crab', protein: 'Seafood', words: ['crab', 'kekda', 'nandu'] },
  { id: 'egg', protein: 'Egg', words: ['egg', 'anda', 'ande', 'muttai', 'mutta', 'guddu', 'अंडा', 'अंडे', 'గుడ్డు', 'ఎగ్', 'முட்டை', 'മുട്ട', 'ಮೊಟ್ಟೆ', 'ডিম'] },

  // Region
  { id: 'hyderabadi', region: 'Hyderabadi', words: ['hyderabadi', 'hyderabad', 'haidrabadi', 'nizami', 'charminar', 'हैदराबादी', 'हैदराबाद', 'హైదరాబాద్', 'హైదరాబాదీ', 'ஹைதராபாத்', 'ഹൈദരാബാദ', 'ಹೈದರಾಬಾದ್', 'হায়দ্রাবাদ', 'حیدرآباد'] },
  { id: 'lucknowi', region: 'Lucknowi', words: ['lucknowi', 'lucknow', 'lakhnavi', 'lakhnawi', 'awadhi', 'awadh', 'avadhi', 'लखनवी', 'लखनऊ', 'अवधी', 'لکھنو'] },
  { id: 'kolkata', region: 'Kolkata', words: ['kolkata', 'calcutta', 'bengali', 'arsalan', 'कोलकाता', 'कलकत्ता', 'কলকাতা'] },
  { id: 'malabar', region: 'Malabar', words: ['malabar', 'thalassery', 'kerala', 'kozhikode', 'calicut', 'kaima', 'jeerakasala', 'മലബാർ', 'തലശ്ശേരി', 'കോഴിക്കോട', 'തലശ്ശേരി', 'மலபார்'] },
  { id: 'donne', region: 'Donne', words: ['donne', 'bangalore', 'bengaluru', 'shivaji', 'ದೊನ್ನೆ'] },
  { id: 'ambur', region: 'Ambur / Dindigul', words: ['ambur', 'aambur', 'vaniyambadi', 'ஆம்பூர்', 'ആമ്പൂർ', 'ఆంబూర్'] },
  { id: 'dindigul', region: 'Ambur / Dindigul', words: ['dindigul', 'thalappakatti', 'திண்டுக்கல்'] },
  { id: 'delhi', region: 'Mughlai', words: ['delhi', 'dilli', 'dehli', 'दिल्ली'] },
  { id: 'mughlai', region: 'Mughlai', words: ['mughlai', 'mughal', 'moghlai', 'मुगलई'] },
  { id: 'moradabadi', region: 'Mughlai', words: ['moradabadi', 'muradabadi', 'मुरादाबादी'] },
  { id: 'sindhi', region: 'Mughlai', words: ['sindhi', 'karachi', 'memoni', 'سندھی'] },
  { id: 'bohri', region: 'Mughlai', words: ['bohri', 'bohra'] },
  { id: 'bhatkali', region: 'Bhatkali', words: ['bhatkali', 'bhatkal'] },
  { id: 'old', words: ['old', 'purani', 'puran', 'पुरानी'] },
  { id: 'seeraga', words: ['seeraga', 'samba', 'jeeraga'] },

  // Served with biryani, or close to it
  { id: 'salan', dish: true, words: ['salan', 'सालन'] },
  { id: 'raita', dish: true, words: ['raita', 'raitha', 'रायता'] },
  { id: 'shorba', dish: true, words: ['shorba', 'sherva', 'शोरबा'] },
  { id: 'haleem', dish: true, words: ['haleem', 'हलीम'] },
  { id: 'kebab', dish: true, words: ['kebab', 'kabab', 'कबाब'] },
  { id: 'pulao', dish: true, words: ['pulao', 'pulav', 'pilaf', 'पुलाव'] },
  { id: 'mandi', dish: true, words: ['mandi'] },

  // How it is cooked
  { id: 'kachchi', words: ['kachchi', 'kacchi', 'kachi', 'kacche', 'kache', 'कच्ची', 'कच्चे', 'কাচ্চি'] },
  { id: 'pakki', words: ['pakki', 'pukki', 'pakke', 'पक्की'] },
  { id: 'cooker', words: ['cooker', 'pressure', 'kukar', 'कुकर', 'కుక్కర్', 'குக்கர்', 'കുക്കർ', 'ಕುಕ್ಕರ್'] },
  { id: 'matka', words: ['matka', 'claypot', 'handi', 'मटका', 'हांडी'] },
  { id: 'quick', words: ['quick', 'easy', 'instant', 'simple', 'fast', 'bachelor', 'आसान', 'झटपट', 'ఈజీ', 'సింపుల్'] },
];

// Words that say nothing about which biryani is wanted
const STOP_WORDS = new Set(
  'a an the of for in on at to and or with my me i how make making cook cooking prepare recipe recipes video videos best good tasty style special authentic homemade home ka ki ke ko kaise banaye banane wala wali se aur রেসিপি रेसिपी की का के कैसे बनाएं'.split(' ')
);

const isLatin = (w) => /^[a-z0-9]+$/.test(w);

/** Rough sound of a word, so "Ranveer" = "ranvir" and "Kapoor" = "kapur". */
export function fold(word) {
  if (!isLatin(word)) return word;
  const f = word
    .replace(/ee|ea/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/y/g, 'i')
    .replace(/ck/g, 'k')
    .replace(/(ch)+h?/g, 'ch')
    .replace(/([bdgkt])h/g, '$1')
    .replace(/aa/g, 'a')
    .replace(/(.)\1+/g, '$1');
  return f.length > 4 ? f.replace(/s$/, '') : f;
}

/** Split text into plain lowercase words. Works for Indian scripts too. */
export function splitWords(text = '') {
  return (
    String(text)
      .normalize('NFKC')
      .toLowerCase()
      .replace(/['’]s\b/g, '')
      .match(/[\p{L}\p{M}\p{N}\u200c\u200d]+/gu) || []
  );
}

/** True when two words differ by at most `max` typed letters. */
export function isClose(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let before = null;
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1));
      // Two swapped letters count as one mistake
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], before[j - 2] + 1);
      }
    }
    before = prev;
    prev = row;
  }
  return prev[b.length] <= max;
}

const latinLookup = new Map();
const latinLong = [];
const scriptWords = [];
for (const concept of CONCEPTS) {
  for (const word of concept.words) {
    if (isLatin(word)) {
      const f = fold(word);
      if (!latinLookup.has(f)) latinLookup.set(f, concept);
      if (word.length >= 6) latinLong.push([f, concept]);
    } else scriptWords.push([word.normalize('NFKC').toLowerCase(), concept]);
  }
}

const conceptCache = new Map();
/** The idea behind a word ("anda" -> egg), or null. Forgives one typo in longer words. */
export function conceptOf(word) {
  if (conceptCache.has(word)) return conceptCache.get(word);
  let found = null;
  if (isLatin(word)) {
    const f = fold(word);
    found = latinLookup.get(f) || null;
    if (!found && word.length >= 6) {
      const hit = latinLong.find(([w]) => w[0] === f[0] && isClose(w, f, 1));
      found = hit ? hit[1] : null;
    }
  } else {
    // Indian scripts glue endings on to words, so look for the word inside
    found = scriptWords.find(([w]) => word.includes(w))?.[1] || null;
  }
  if (conceptCache.size > 8000) conceptCache.clear();
  conceptCache.set(word, found);
  return found;
}

/** The ideas mentioned in a text, in order, without repeats. */
export function conceptsIn(text) {
  const clean = String(text || '').replace(/\bnon[\s-]*veg(etarian)?\b/gi, ' ');
  const found = [];
  for (const word of splitWords(clean)) {
    const c = conceptOf(word);
    if (c && !found.includes(c)) found.push(c);
  }
  // "Gosht" also just means meat: "kachche gosht ki chicken biryani" is chicken
  const meatWord = /\b(chicken|beef)\b/i.test(clean) && /\bg[h]?osht\b/i.test(clean) && !/\b(mutton|goat|lamb)\b/i.test(clean);
  return meatWord ? found.filter((c) => c.id !== 'mutton') : found;
}

export const mentionsBiryani = (text) => conceptsIn(text).some((c) => c.id === 'biryani');

/** Mostly written in an Indian script, so English words may not appear in it. */
export function isIndianScript(text = '') {
  const letters = String(text).match(/\p{L}/gu) || [];
  return letters.filter((l) => !/\p{Script=Latin}/u.test(l)).length > letters.length * 0.3;
}

/** Start of a description, without hashtags and links (creators fill those with every keyword). */
export function plainDescription(text = '') {
  return String(text)
    .replace(/https?:\/\/\S+|#[^\s#]+/g, ' ')
    .slice(0, 300);
}

/** Search text -> the words that matter. "biryani" only counts when it is the only word. */
export function parseQuery(query) {
  const terms = [];
  for (const word of splitWords(query)) {
    const concept = conceptOf(word);
    if (!concept && STOP_WORDS.has(word)) continue;
    if (concept?.id === 'biryani') continue;
    if (concept && terms.some((t) => t.concept === concept)) continue;
    terms.push({ word, folded: fold(word), concept });
  }
  return terms;
}
