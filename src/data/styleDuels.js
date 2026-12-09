import { mockBiryaniVideos } from './mockBiryaniVideos';

export const STYLE_DUELS = [
  {
    id: 'kachchi-pukki',
    label: 'Kachchi or Pukki',
    question: 'Raw marinated meat, or meat cooked in yakhni first?',
    left: {
      name: 'Hyderabadi Kachchi',
      meat: 'Raw, marinated in hung curd',
      rice: 'Aged basmati, par-boiled to 70%',
      finish: 'Birista, saffron milk, a little kewra',
      flame: '25–40 min sealed dum',
      cookWhen: 'You can marinate ahead and you have a heavy handi that seals.',
      terms: ['kachchi', 'kache'],
      searchQuery: 'Hyderabadi Kachchi dum biryani',
    },
    right: {
      name: 'Lucknowi Pukki',
      meat: 'Cooked first in a strained yakhni',
      rice: 'Aged basmati, boiled a little softer',
      finish: 'Mace, rose water, kewra, pale fried onion',
      flame: '20–30 min gentle dum',
      cookWhen: 'You want a softer, floral pot and you would rather cook the meat before it meets the rice.',
      terms: ['pukki', 'pakki', 'yakhni', 'awadhi'],
      searchQuery: 'Lucknowi Awadhi yakhni biryani',
    },
  },
  {
    id: 'ambur-dindigul',
    label: 'Ambur or Dindigul',
    question: 'Red-chilli Seeraga Samba, or shallot and stone flower?',
    left: {
      name: 'Ambur',
      meat: 'Cooked in a sour-curd gravy',
      rice: 'Aged Seeraga Samba',
      finish: 'Soaked red-chilli paste, mint, no turmeric',
      flame: '15–20 min on a low flame',
      cookWhen: 'You want a coral-coloured, chilli-forward pot and you have dried red chillies.',
      terms: ['ambur'],
      searchQuery: 'Ambur biryani',
    },
    right: {
      name: 'Dindigul',
      meat: 'Cooked with crushed sambar shallots',
      rice: 'Seeraga Samba',
      finish: 'Black pepper, kalpasi, tangy curd',
      flame: '15–20 min on a low flame',
      cookWhen: 'You want pepper and shallot in the lead, with a short grain that drinks the gravy.',
      terms: ['dindigul', 'kalpasi', 'thalappakatti'],
      searchQuery: 'Dindigul biryani',
    },
  },
  {
    id: 'donne-malabar',
    label: 'Donne or Malabar',
    question: 'Green herb paste, or ghee-toasted Kaima?',
    left: {
      name: 'Bengaluru Donne',
      meat: 'Cooked in a coriander-mint paste',
      rice: 'Seeraga Samba',
      finish: 'Green chilli, methi, pepper — no saffron, no curd',
      flame: 'About 15 min covered',
      cookWhen: 'The fridge has a bunch of coriander and mint and you want a bright, peppery pot.',
      terms: ['donne'],
      searchQuery: 'Donne biryani',
    },
    right: {
      name: 'Thalassery Malabar',
      meat: 'Cooked with fried onion and fennel',
      rice: 'Kaima or Jeerakasala, toasted in ghee',
      finish: 'Cashews, raisins, fried shallots',
      flame: 'About 15–20 min dum',
      cookWhen: 'You have short-grain Kaima and you want ghee, fennel, and a handful of cashews.',
      terms: ['thalassery', 'malabar', 'kaima', 'jeerakasala'],
      searchQuery: 'Thalassery Malabar biryani',
    },
  },
];

export function pickVideoForSide(videos, side) {
  const pool = videos?.length ? videos : mockBiryaniVideos;
  let best = null;
  let bestScore = 0;

  for (const video of pool) {
    const title = (video.title || '').toLowerCase();
    const text = `${title} ${video.description || ''} ${video.region || ''}`.toLowerCase();
    let score = 0;
    for (const term of side.terms) {
      if (title.includes(term)) score += 4;
      else if (text.includes(term)) score += 2;
    }
    if (score === 0) continue;
    if (video.category === 'Recipes') score += 3;
    else if (video.category === 'Cooking Techniques') score += 2;
    if (score > bestScore) {
      best = video;
      bestScore = score;
    }
  }

  return best;
}
