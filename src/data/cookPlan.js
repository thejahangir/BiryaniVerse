// Step-by-step cook plan for a video: the ordered steps shared by the
// serving-time planner, hands-free cook mode, the layering diagram and the
// doneness guides. Built from the same style/protein detection and timers
// as the cook-along panel, so every view agrees on the method.

import { getCookAlongForVideo, getRecipeProfile, usesCookedMeat } from './culinaryCompanion';

const PROTEIN_NAMES = {
  mutton: 'mutton',
  beef: 'beef',
  chicken: 'chicken',
  'egg-chicken': 'chicken',
  seafood: 'prawns',
  egg: 'eggs',
  kathal: 'jackfruit',
  subz: 'vegetables',
};

/**
 * How the pot is built:
 * - kachchi: raw marinated meat at the bottom, par-boiled rice on top
 * - pakki: meat cooked first, then layered with rice
 * - onepot: short-grain rice cooked in the masala, then sealed
 * - malabar: masala and ghee rice cooked apart, then layered
 */
export function getCookMethod(style, kind, precooked = false) {
  if (style === 'donne' || style === 'ambur' || style === 'dindigul') return 'onepot';
  if (style === 'malabar') return 'malabar';
  const meat = kind === 'mutton' || kind === 'beef' || kind === 'chicken' || kind === 'egg-chicken';
  if ((style === 'hyderabadi' || style === 'matka') && meat && !precooked) return 'kachchi';
  return 'pakki';
}

export const METHOD_LABELS = {
  kachchi: 'Raw meat method: raw marinated meat cooks under the rice (kachchi)',
  pakki: 'Cooked meat method: meat is cooked first, then layered with rice (pakki)',
  onepot: 'One-pot method: rice cooks right in the masala',
  malabar: 'Layered method: masala and ghee rice cooked apart, then layered',
};

/** Short names for the same methods, for tight spaces. */
export const METHOD_SHORT = {
  kachchi: 'Raw meat method',
  pakki: 'Cooked meat method',
  onepot: 'One-pot',
  malabar: 'Layered ghee rice',
};

function marinateMinutes(method, kind) {
  const slow = kind === 'mutton' || kind === 'beef';
  if (kind === 'seafood') return 20;
  if (kind === 'egg') return 15;
  if (kind === 'kathal' || kind === 'subz') return 30;
  if (method === 'kachchi') return slow ? 240 : 120;
  return slow ? 60 : 30;
}

function cookMeatMinutes(kind, method) {
  if (kind === 'mutton' || kind === 'beef') return method === 'onepot' ? 35 : 55;
  if (kind === 'seafood' || kind === 'egg') return 8;
  if (kind === 'kathal' || kind === 'subz') return 15;
  return method === 'onepot' ? 15 : 25;
}

/** Bottom-to-top layers of the pot for the layering diagram. */
export function getPotLayers(method, style) {
  if (method === 'kachchi') {
    return [
      { id: 'meat', label: 'Ghee and raw marinated meat', tone: 'meat' },
      { id: 'herb1', label: 'Birista, mint and coriander', tone: 'herb' },
      { id: 'rice1', label: 'Rice cooked to 70%', tone: 'rice' },
      { id: 'herb2', label: 'More birista and mint', tone: 'herb' },
      { id: 'rice2', label: 'Rice cooked to 90%', tone: 'rice' },
      { id: 'saffron', label: 'Saffron milk and melted ghee', tone: 'saffron' },
      { id: 'seal', label: 'Lid sealed with dough', tone: 'seal' },
    ];
  }
  if (method === 'onepot') {
    return [
      { id: 'masala', label: 'Meat cooked in the masala', tone: 'meat' },
      { id: 'water', label: 'Water a finger above the rice', tone: 'stock' },
      { id: 'rice', label: 'Soaked short-grain rice', tone: 'rice' },
      { id: 'herb', label: 'Mint, coriander and ghee', tone: 'herb' },
      { id: 'seal', label: 'Lid on, pot on a hot tawa', tone: 'seal' },
    ];
  }
  if (method === 'malabar') {
    return [
      { id: 'masala', label: 'Thick meat masala', tone: 'meat' },
      { id: 'rice1', label: 'Ghee rice', tone: 'rice' },
      { id: 'nuts', label: 'Fried onions, cashews and raisins', tone: 'herb' },
      { id: 'rice2', label: 'More ghee rice', tone: 'rice' },
      { id: 'garnish', label: 'Rose water, mint and ghee', tone: 'saffron' },
      { id: 'seal', label: 'Lid sealed tight', tone: 'seal' },
    ];
  }
  if (style === 'kolkata') {
    return [
      { id: 'meat', label: 'Cooked meat in its gravy', tone: 'meat' },
      { id: 'potato', label: 'Fried potatoes and boiled eggs', tone: 'potato' },
      { id: 'rice1', label: 'Rice cooked to 80%', tone: 'rice' },
      { id: 'attar', label: 'Kewra, rose water and mitha attar', tone: 'saffron' },
      { id: 'rice2', label: 'More rice', tone: 'rice' },
      { id: 'seal', label: 'Lid sealed with dough', tone: 'seal' },
    ];
  }
  return [
    { id: 'meat', label: 'Cooked meat or yakhni masala', tone: 'meat' },
    { id: 'rice1', label: 'Rice cooked to 70%', tone: 'rice' },
    { id: 'herb', label: 'Birista, mint and kewra', tone: 'herb' },
    { id: 'rice2', label: 'Rice cooked to 80%', tone: 'rice' },
    { id: 'saffron', label: 'Saffron milk and ghee', tone: 'saffron' },
    { id: 'seal', label: 'Lid sealed with dough', tone: 'seal' },
  ];
}

/**
 * Ordered steps for a video. Each step:
 * { id, title, detail, minutes, parallel?, timerSeconds?, doneness?, layering? }
 * `parallel` steps (soaking) run alongside the step before them, so they
 * do not add to the total time.
 */
export function getCookPlan(video) {
  const { style, kind } = getRecipeProfile(video);
  const cookAlong = getCookAlongForVideo(video);
  const method = getCookMethod(style, kind, usesCookedMeat(video));
  const protein = PROTEIN_NAMES[kind] || 'meat';
  const timerSec = (id, fallback) =>
    cookAlong.timers.find((t) => t.id === id)?.seconds ?? fallback;
  const dumMin = Math.round(timerSec('dum', 25 * 60) / 60);
  const restMin = Math.round(timerSec('rest', 10 * 60) / 60);
  const paleOnions = style === 'lucknowi' || style === 'donne';

  const onions = {
    id: 'onions',
    title: paleOnions ? 'Fry the onions light golden' : 'Fry the onions dark brown (birista)',
    detail: paleOnions
      ? 'Slice onions thin and fry in oil until golden, not brown. Keep the oil.'
      : 'Slice onions thin and fry on medium heat until dark brown and crispy. Take them out on a paper and keep the oil.',
    minutes: 25,
    doneness: { type: 'onion', target: paleOnions ? 'golden' : 'brown' },
  };
  const marinate = {
    id: 'marinate',
    title: `Marinate the ${protein}`,
    detail:
      method === 'kachchi'
        ? `Mix the ${protein} with curd, ginger-garlic paste, chilli, lemon, mint and half the fried onions. Cover and keep in the fridge.`
        : `Mix the ${protein} with curd, ginger-garlic paste and spices. Cover and keep aside.`,
    minutes: marinateMinutes(method, kind),
    passive: true,
  };

  let steps;
  if (method === 'onepot') {
    steps = [
      marinate,
      {
        id: 'soak',
        title: 'Soak the rice',
        detail: 'Wash the small-grain rice until the water is clear, then leave it in water.',
        minutes: 20,
        parallel: true,
        passive: true,
        timerSeconds: timerSec('soak', 20 * 60),
      },
      { ...onions, minutes: 15, title: 'Fry onions and build the masala', detail: 'Fry the onions, then add the green paste or chilli paste. Cook until oil comes out on the sides.' },
      {
        id: 'cook-meat',
        title: `Cook the ${protein} in the masala`,
        detail: `Add the ${protein}, cover and cook until it is almost done.`,
        minutes: cookMeatMinutes(kind, method),
      },
      {
        id: 'rice-in',
        title: 'Add water and rice',
        detail: 'Pour in hot water and check the salt. Add the rice and boil until the water comes down to the level of the rice.',
        minutes: 10,
        doneness: { type: 'shortgrain' },
        layering: true,
      },
      {
        id: 'dum',
        title: 'Close the pot and cook on low heat (dum)',
        detail: 'Close the lid tight, keep the pot on a hot tawa and turn the flame to the lowest.',
        minutes: dumMin,
        timerSeconds: dumMin * 60,
        doneness: { type: 'seal' },
      },
    ];
  } else {
    const parboilTarget = method === 'malabar' ? 'ghee rice' : '70%';
    steps = [
      onions,
      marinate,
      ...(method === 'kachchi'
        ? []
        : [
            {
              id: 'cook-meat',
              title: method === 'malabar' ? `Cook the ${protein} masala` : `Cook the ${protein}`,
              detail:
                style === 'lucknowi'
                  ? `Boil the ${protein} slowly with whole spices tied in a cloth (potli) until soft. Strain and keep the stock (yakhni).`
                  : `Cook the ${protein} in its masala until soft and the gravy is thick.`,
              minutes: cookMeatMinutes(kind, method),
            },
          ]),
      {
        id: 'soak',
        title: 'Soak the rice',
        detail: 'Wash the rice three times, then leave it in water. This keeps the grains long and unbroken.',
        minutes: method === 'malabar' ? 20 : 40,
        parallel: true,
        passive: true,
      },
      {
        id: 'parboil',
        title: method === 'malabar' ? 'Cook the ghee rice' : 'Half-boil the rice',
        detail:
          method === 'malabar'
            ? 'Fry whole spices in ghee, add the rice and water, and cook until just done.'
            : `Boil in salty water with whole spices. Drain the rice when it is ${parboilTarget} cooked.`,
        minutes: method === 'malabar' ? 15 : Math.round(timerSec('parboil', 6 * 60) / 60),
        timerSeconds: method === 'malabar' ? 15 * 60 : timerSec('parboil', 6 * 60),
        doneness: { type: 'rice', target: method === 'kachchi' ? 'both' : '70' },
      },
      {
        id: 'layer',
        title: 'Layer the pot',
        detail: 'Put the layers in the pot in this order, starting from the bottom.',
        minutes: 10,
        layering: true,
      },
      {
        id: 'dum',
        title: 'Close the pot and cook on low heat (dum)',
        detail:
          method === 'kachchi'
            ? 'Seal the lid with dough. Cook 5 minutes on high flame, then put the pot on a tawa on the lowest flame.'
            : 'Close the lid tight and cook on the lowest flame with a tawa under the pot.',
        minutes: dumMin + (method === 'kachchi' ? 5 : 0),
        timerSeconds: (dumMin + (method === 'kachchi' ? 5 : 0)) * 60,
        doneness: { type: 'seal' },
      },
    ];
  }

  steps.push({
    id: 'rest',
    title: 'Rest, then open',
    detail: 'Switch off the flame and do not open the lid yet. Then open from one side and mix gently with a flat spoon.',
    minutes: restMin,
    timerSeconds: restMin * 60,
    passive: true,
  });

  const totalMinutes = steps.reduce((sum, s) => sum + (s.parallel ? 0 : s.minutes), 0);
  return {
    style,
    kind,
    method,
    recipeName: cookAlong.recipeName,
    steps,
    layers: getPotLayers(method, style),
    totalMinutes,
  };
}

/**
 * Work backwards from a serving time. Returns the steps with start/end
 * Dates, in the order they begin. Parallel steps end when the next
 * non-parallel step starts.
 */
export function scheduleCookPlan(plan, serveAt) {
  const serveMs = serveAt.getTime();
  const timed = [];
  let cursor = serveMs;
  for (let i = plan.steps.length - 1; i >= 0; i -= 1) {
    const step = plan.steps[i];
    if (step.parallel) {
      // Ends when the step after it starts (the cursor right now).
      timed.push({ ...step, start: new Date(cursor - step.minutes * 60_000), end: new Date(cursor) });
      continue;
    }
    const start = cursor - step.minutes * 60_000;
    timed.push({ ...step, start: new Date(start), end: new Date(cursor) });
    cursor = start;
  }
  return timed.sort((a, b) => a.start - b.start);
}

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
