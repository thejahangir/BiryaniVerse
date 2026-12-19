// Occasion collections that follow the calendar. Islamic dates move about
// 11 days a year and depend on the moon sighting, so each window is a few
// days wide around the expected date.

import { getCookPlan } from './cookPlan';

const text = (v) => `${v.title || ''} ${v.description || ''}`.toLowerCase();
const isRecipe = (v) => v.category === 'Recipes' || v.category === 'Cooking Techniques';

export const OCCASIONS = [
  {
    id: 'eid',
    title: 'Eid feast',
    shortTitle: 'Eid',
    blurb: 'Special mutton biryanis for Eid guests.',
    servings: 10,
    windows: [
      ['2026-03-17', '2026-03-23'],
      ['2026-05-24', '2026-05-30'],
      ['2027-03-07', '2027-03-13'],
      ['2027-05-14', '2027-05-20'],
      ['2028-02-23', '2028-02-29'],
      ['2028-05-02', '2028-05-08'],
    ],
    match: (v) =>
      /\b(eid|bakrid|bakra|qurbani)\b/.test(text(v)) ||
      (isRecipe(v) && (v.protein === 'Mutton' || v.protein === 'Beef / Buff')),
  },
  {
    id: 'iftar',
    title: 'Ramzan iftar',
    shortTitle: 'Iftar',
    blurb: 'Ready in 2 hours or less, in time for iftar.',
    servings: 6,
    windows: [
      ['2027-02-07', '2027-03-09'],
      ['2028-01-27', '2028-02-26'],
    ],
    match: (v) =>
      /\b(ramzan|ramadan|iftar)\b/.test(text(v)) ||
      (isRecipe(v) && getCookPlan(v).totalMinutes <= 120),
  },
  {
    id: 'monsoon',
    title: 'Rainy day',
    shortTitle: 'Rainy day',
    blurb: 'Comforting egg, prawn and Kolkata aloo biryanis.',
    servings: 4,
    months: [6, 7, 8, 9],
    match: (v) =>
      /\b(monsoon|rain|comfort)\b/.test(text(v)) ||
      v.protein === 'Egg' ||
      v.protein === 'Seafood' ||
      v.region === 'Kolkata',
  },
  {
    id: 'wedding',
    title: 'Weddings & big parties',
    shortTitle: 'Wedding',
    blurb: 'Big-pot biryanis for a crowd.',
    servings: 50,
    months: [11, 12, 1, 2],
    match: (v) =>
      /\b(deg|degh|wedding|shaadi|dawat|bulk|feast|300 people|giant|village)\b/.test(text(v)),
  },
];

const DAY = 86_400_000;
const parseDay = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};

/**
 * Where an occasion sits relative to today: in season, coming up (with the
 * days left), or out of season. Month-based occasions repeat every year.
 */
export function getOccasionStatus(occasion, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (occasion.months) {
    const month = now.getMonth() + 1;
    if (occasion.months.includes(month)) return { state: 'now', days: 0 };
    for (let i = 1; i <= 12; i += 1) {
      const probe = new Date(now.getFullYear(), now.getMonth() + i, 1);
      if (occasion.months.includes(probe.getMonth() + 1)) {
        return { state: 'later', days: Math.round((probe.getTime() - today) / DAY) };
      }
    }
  }
  let nextStart = Infinity;
  for (const [from, to] of occasion.windows || []) {
    const start = parseDay(from);
    const end = parseDay(to);
    if (today >= start && today <= end) return { state: 'now', days: 0 };
    if (start > today) nextStart = Math.min(nextStart, start);
  }
  if (nextStart === Infinity) return { state: 'later', days: Infinity };
  return { state: 'later', days: Math.round((nextStart - today) / DAY) };
}

export function getOccasion(id) {
  return OCCASIONS.find((o) => o.id === id) || null;
}

/** Occasions in the order to show them: in season first, then soonest. */
export function sortedOccasions(now = new Date()) {
  return OCCASIONS.map((o) => ({ ...o, status: getOccasionStatus(o, now) })).sort(
    (a, b) => a.status.days - b.status.days
  );
}

export function statusLabel(status) {
  if (status.state === 'now') return 'In season';
  if (!Number.isFinite(status.days)) return 'Any time';
  if (status.days <= 45) return `In ${status.days} days`;
  const months = Math.round(status.days / 30);
  return months <= 1 ? 'Next month' : `In ${months} months`;
}
