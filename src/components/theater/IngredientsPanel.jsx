import { Check, ShoppingBasket, Users } from 'lucide-react';
import { formatScaledQuantity } from '../../utils/formatQuantity';

const SERVING_OPTIONS = [2, 4, 6, 10, 25, 50];

function displayUnit(qty, unit) {
  const singular = qty === '1' || /^[⅛¼½¾]$/.test(qty);
  if (unit === 'pc' || unit === 'pcs') return singular ? 'pc' : 'pcs';
  if (unit === 'cup' || unit === 'cups') return singular ? 'cup' : 'cups';
  return unit;
}

/** Serving scaler, tick-off ingredient list and the shopping-list button. */
export default function IngredientsPanel({
  cookAlong,
  servings,
  onServingsChange,
  checked,
  onToggleChecked,
  shoppingServings,
  onAddToShoppingList,
  onOpenShoppingList,
}) {
  const onList = shoppingServings === servings;
  const total = cookAlong.ingredients.length;
  const ticked = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-taupe-600 dark:text-taupe-300">
          <Users className="w-4 h-4 text-saffron" aria-hidden="true" />
          Serves
        </span>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Servings">
          {SERVING_OPTIONS.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => onServingsChange(count)}
              aria-pressed={servings === count}
              className={`min-w-9 h-8 px-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                servings === count
                  ? 'bg-saffron text-white'
                  : 'bg-white dark:bg-charcoal text-taupe-800 dark:text-taupe-200 border border-sand dark:border-umber hover:border-saffron'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-taupe-600 dark:text-taupe-300">
        Amounts for a home kitchen. Tick each item once you have it ready
        {ticked > 0 ? ` · ${ticked} of ${total} ready` : ''}.
      </p>

      <ul className="space-y-0.5">
        {cookAlong.ingredients.map((ing, idx) => {
          const isChecked = Boolean(checked[idx]);
          const qty = formatScaledQuantity(ing.amount, cookAlong.baseServings, servings, ing.unit);
          const showGroup = ing.group && cookAlong.ingredients[idx - 1]?.group !== ing.group;
          return (
            <li key={`${ing.group}-${ing.name}`}>
              {showGroup && (
                <p className="pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400">
                  {ing.group}
                </p>
              )}
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => onToggleChecked(idx)}
                className={`w-full flex items-start gap-2.5 text-left px-2 py-1.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  isChecked ? 'opacity-60' : 'hover:bg-white dark:hover:bg-charcoal'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                    isChecked ? 'bg-leaf border-leaf text-white' : 'border-taupe-300 dark:border-taupe-400'
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3" />}
                </span>
                <span className={isChecked ? 'line-through text-taupe-500' : 'text-charcoal dark:text-cream'}>
                  <strong className="tabular-nums text-saffron-ink dark:text-saffron">
                    {qty} {displayUnit(qty, ing.unit)}
                  </strong>{' '}
                  {ing.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber">
        <button
          type="button"
          onClick={onAddToShoppingList}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
            onList ? 'bg-leaf text-white' : 'bg-saffron text-white hover:bg-saffron-hover'
          }`}
        >
          {onList ? <Check className="w-4 h-4" aria-hidden="true" /> : <ShoppingBasket className="w-4 h-4" aria-hidden="true" />}
          {onList
            ? `On your list for ${servings}`
            : shoppingServings
              ? `Update list to ${servings} servings`
              : 'Add to shopping list'}
        </button>
        {shoppingServings ? (
          <button type="button" onClick={onOpenShoppingList} className="text-xs font-bold text-saffron hover:underline cursor-pointer">
            Open list
          </button>
        ) : (
          <span className="text-[11px] text-taupe-600 dark:text-taupe-300">Add more recipes and send the list on WhatsApp</span>
        )}
      </div>
    </div>
  );
}
