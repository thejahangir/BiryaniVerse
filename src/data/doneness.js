// Visual doneness guides shown inside the matching cook step.
// Colours are approximations of what the food looks like in the pan.

export const DONENESS_GUIDES = {
  onion: {
    title: 'Onion colour',
    hint: 'Onions keep getting darker for a minute after you take them out, so take them out a little early.',
    stages: [
      { id: 'pale', color: '#F1DFAE', label: 'Pale', note: 'Too early. Keep frying.' },
      { id: 'golden', color: '#D69A3C', label: 'Golden', note: 'Right for Lucknowi and Donne biryani.' },
      { id: 'brown', color: '#8E5121', label: 'Deep brown', note: 'Right for Hyderabadi and Kolkata biryani.' },
      { id: 'burnt', color: '#36200F', label: 'Too far', note: 'Burnt and bitter. Fry new onions.' },
    ],
  },
  rice: {
    title: 'Is the rice ready?',
    hint: 'Press a grain between your fingers, or bite it.',
    stages: [
      { id: '50', color: '#FBF6EC', ring: '#D9CBB4', core: 0.55, label: '50%', note: 'Hard white centre. Boil more.' },
      { id: '70', color: '#FBF6EC', ring: '#D9CBB4', core: 0.3, label: '70%', note: 'Small hard centre. Use for the bottom layer.' },
      { id: '90', color: '#FBF6EC', ring: '#D9CBB4', core: 0.08, label: '90%', note: 'Almost soft. Use for the top layer.' },
    ],
  },
  shortgrain: {
    title: 'Water level',
    hint: 'Close the pot as soon as the rice starts showing above the water.',
    stages: [
      { id: 'covered', color: '#C9DCE6', label: 'Covered', note: 'Rice still under water. Keep boiling.' },
      { id: 'level', color: '#E6D7B5', label: 'Level', note: 'Water at the rice level. Close the pot now.' },
      { id: 'pitted', color: '#F3E9D2', label: 'Pitted', note: 'Small holes on top. A little late: add a splash of hot water.' },
    ],
  },
  seal: {
    title: 'Is the pot closed well?',
    hint: 'The steam must stay inside the pot. That is what cooks the biryani.',
    checks: [
      'The dough on the lid is firm and no steam comes out from the sides.',
      'Hold your hand over the lid: it feels warm, but no wet steam.',
      'Listen: a soft, steady sizzle means it is cooking, not burning.',
      'Smell burning? Put a tawa under the pot and lower the flame.',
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
