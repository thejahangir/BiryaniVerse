import { mockBiryaniVideos } from './mockBiryaniVideos';

export const STYLE_DUELS = [
  {
    id: 'kachchi-pukki',
    label: 'Raw meat or cooked meat?',
    question: 'Put raw marinated meat in the pot, or cook the meat in stock first?',
    left: {
      name: 'Hyderabadi Kachchi',
      meat: 'Raw, soaked in thick curd and spices',
      rice: 'Old basmati, boiled only 70% (still firm)',
      finish: 'Fried onions, saffron milk, a little kewra water',
      flame: '25–40 min on low heat, lid sealed',
      cookWhen: 'You can soak the meat a few hours early and you have a heavy pot with a tight lid.',
      terms: ['kachchi', 'kache'],
      searchQuery: 'Hyderabadi Kachchi dum biryani',
    },
    right: {
      name: 'Lucknowi Pukki',
      meat: 'Cooked first in meat stock (yakhni)',
      rice: 'Aged basmati, boiled a little softer',
      finish: 'Javitri, rose water, kewra, light fried onion',
      flame: '20–30 min on low heat',
      cookWhen: 'You like a soft, fragrant biryani and want the meat fully cooked before it goes in.',
      terms: ['pukki', 'pakki', 'yakhni', 'awadhi'],
      searchQuery: 'Lucknowi Awadhi yakhni biryani',
    },
  },
  {
    id: 'ambur-dindigul',
    label: 'Red chilli or black pepper?',
    question: 'Small-grain rice with red chilli, or with small onions and pepper?',
    left: {
      name: 'Ambur',
      meat: 'Cooked in a sour curd gravy',
      rice: 'Old jeera samba rice (small grain)',
      finish: 'Red chilli paste, mint, no haldi',
      flame: '15–20 min on low heat',
      cookWhen: 'You want a red, spicy biryani and you have dried red chillies.',
      terms: ['ambur'],
      searchQuery: 'Ambur biryani',
    },
    right: {
      name: 'Dindigul',
      meat: 'Cooked with crushed small onions',
      rice: 'Jeera samba rice (small grain)',
      finish: 'Black pepper, kalpasi (stone flower), sour curd',
      flame: '15–20 min on low heat',
      cookWhen: 'You like a peppery taste and small rice that soaks up the gravy.',
      terms: ['dindigul', 'kalpasi', 'thalappakatti'],
      searchQuery: 'Dindigul biryani',
    },
  },
  {
    id: 'donne-malabar',
    label: 'Green masala or ghee rice?',
    question: 'Rice cooked in green coriander-mint masala, or small rice fried in ghee?',
    left: {
      name: 'Bengaluru Donne',
      meat: 'Cooked in a green coriander-mint paste',
      rice: 'Jeera samba rice (small grain)',
      finish: 'Green chilli, methi, pepper — no saffron, no curd',
      flame: 'About 15 min with the lid on',
      cookWhen: 'You have lots of coriander and mint at home and want a fresh, green biryani.',
      terms: ['donne'],
      searchQuery: 'Donne biryani',
    },
    right: {
      name: 'Thalassery Malabar',
      meat: 'Cooked with fried onion and saunf',
      rice: 'Small Kerala rice (kaima), fried in ghee',
      finish: 'Kaju, kishmish, fried small onions',
      flame: 'About 15–20 min on low heat',
      cookWhen: 'You have small Kerala rice and like ghee, saunf and kaju.',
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
