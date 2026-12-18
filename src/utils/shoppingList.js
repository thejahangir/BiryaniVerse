// Shopping list: scaled cook-along ingredients from one or more recipes,
// merged into a single list ("Salt, for the rice water" and "Salt" become
// one line). Teaspoons and tablespoons are summed in teaspoons.

import { formatScaledQuantity } from './formatQuantity';

const SKIP = /^water\b/i;
const STAPLES =
  /\b(salt|oil|ghee|turmeric|chilli powder|red chilli powder|cumin|jeera|cardamom|cloves?|cinnamon|bay leaves|garam masala|sugar|ginger-garlic paste|lemon juice|peppercorns|fennel|star anise)\b/i;

export const SHOPPING_GROUPS = ['Protein & marinade', 'Rice & dum', 'Finish & garnish'];

export function ingredientKey(name) {
  return name.split(',')[0].trim().toLowerCase();
}

function displayName(name) {
  const base = name.split(',')[0].trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/** Snapshot of a recipe's ingredients at a serving count, for storage. */
export function buildShoppingEntry(video, cookAlong, servings) {
  return {
    id: video.id,
    title: video.title,
    recipeName: cookAlong.recipeName,
    servings,
    addedAt: Date.now(),
    items: cookAlong.ingredients
      .filter((ing) => !SKIP.test(ing.name))
      .map((ing) => ({
        name: ing.name,
        group: ing.group,
        unit: ing.unit,
        amount: (ing.amount * servings) / cookAlong.baseServings,
      })),
  };
}

function normaliseUnit(unit, amount) {
  if (unit === 'tbsp') return { unit: 'tsp', amount: amount * 3 };
  if (unit === 'pc') return { unit: 'pcs', amount };
  if (unit === 'cups') return { unit: 'cup', amount };
  return { unit, amount };
}

function displayAmount(unit, amount) {
  let u = unit;
  let a = amount;
  if (u === 'tsp' && a >= 3) {
    u = 'tbsp';
    a /= 3;
  }
  if (u === 'g' && a >= 1000) return { qty: `${Math.round(a / 50) / 20}`, unit: 'kg' };
  if (u === 'ml' && a >= 1000) return { qty: `${Math.round(a / 50) / 20}`, unit: 'litre' };
  const qty = formatScaledQuantity(a, 1, 1, u);
  if (u === 'pcs' && qty === '1') u = 'pc';
  if (u === 'cup' && qty !== '1' && !/^[⅛¼½¾]$/.test(qty)) u = 'cups';
  return { qty, unit: u };
}

/** Merge every entry's items into one list of { key, name, qty, unit, group, from }. */
export function mergeShoppingList(entries) {
  const map = new Map();
  entries.forEach((entry) => {
    entry.items.forEach((item) => {
      const { unit, amount } = normaliseUnit(item.unit, item.amount);
      const key = `${ingredientKey(item.name)}|${unit}`;
      const existing = map.get(key);
      if (existing) {
        existing.amount += amount;
        if (!existing.from.includes(entry.id)) existing.from.push(entry.id);
      } else {
        map.set(key, {
          key,
          name: displayName(item.name),
          group: item.group,
          unit,
          amount,
          from: [entry.id],
          staple: STAPLES.test(item.name),
        });
      }
    });
  });
  return [...map.values()].map((item) => ({ ...item, ...displayAmount(item.unit, item.amount) }));
}

export function shoppingListText(entries, items, haveKeys) {
  const header = entries.map((e) => `${e.title.split('|')[0].trim()} (serves ${e.servings})`).join(', ');
  const toBuy = items.filter((i) => !haveKeys.includes(i.key));
  const lines = toBuy.map((i) => `• ${i.qty} ${i.unit} ${i.name}`);
  return `BiryaniVerse shopping list\nFor: ${header}\n\n${lines.join('\n')}\n\nhttps://biryaniverse.shop`;
}
