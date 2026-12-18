// Visual doneness guides shown inside the matching cook step.
// Colours are approximations of what the food looks like in the pan.

export const DONENESS_GUIDES = {
  onion: {
    title: 'Onion colour',
    hint: 'Onions keep darkening for a minute after you lift them out, so pull them one shade early.',
    stages: [
      { id: 'pale', color: '#F1DFAE', label: 'Pale', note: 'Soft and sweet. Keep frying.' },
      { id: 'golden', color: '#D69A3C', label: 'Golden', note: 'For Lucknowi and Donne pots.' },
      { id: 'brown', color: '#8E5121', label: 'Deep brown', note: 'Birista for Hyderabadi and Kolkata.' },
      { id: 'burnt', color: '#36200F', label: 'Too far', note: 'Bitter. Fry a fresh batch.' },
    ],
  },
  rice: {
    title: 'Rice par-boil',
    hint: 'Press a grain between your fingers, or bite it.',
    stages: [
      { id: '50', color: '#FBF6EC', ring: '#D9CBB4', core: 0.55, label: '50%', note: 'Breaks with a hard white core. Too early.' },
      { id: '70', color: '#FBF6EC', ring: '#D9CBB4', core: 0.3, label: '70%', note: 'Snaps clean with a small core. First layer.' },
      { id: '90', color: '#FBF6EC', ring: '#D9CBB4', core: 0.08, label: '90%', note: 'Soft, a pin of bite left. Top layer.' },
    ],
  },
  shortgrain: {
    title: 'Water level',
    hint: 'Seal the pot when the rice first breaks through the water.',
    stages: [
      { id: 'covered', color: '#C9DCE6', label: 'Covered', note: 'Rice still under the water. Keep boiling.' },
      { id: 'level', color: '#E6D7B5', label: 'Level', note: 'Water at the rice. Seal the pot now.' },
      { id: 'pitted', color: '#F3E9D2', label: 'Pitted', note: 'Steam holes show. Late, so add a splash of hot water.' },
    ],
  },
  seal: {
    title: 'Seal check',
    hint: 'A good seal keeps every bit of steam inside the pot.',
    checks: [
      'The dough has firmed and no steam shows at the rim.',
      'Hold your palm over the lid: warm, but no wet puffs.',
      'Listen close: a faint, steady sizzle means the base is cooking, not burning.',
      'Smell burning? Move the pot onto a tawa and lower the flame.',
    ],
  },
};

/** The stage the cook is aiming for, given a step's doneness spec. */
export function targetStages(spec) {
  if (!spec) return [];
  if (spec.type === 'onion') return [spec.target || 'brown'];
  if (spec.type === 'rice') return spec.target === 'both' ? ['70', '90'] : [spec.target || '70'];
  if (spec.type === 'shortgrain') return ['level'];
  return [];
}
