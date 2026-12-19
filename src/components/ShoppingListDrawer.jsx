import { useMemo, useRef, useState } from 'react';
import { Check, Copy, MessageCircle, PackageCheck, ShoppingBasket, Trash2, X } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import { useMotionState } from './Presence';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { mergeShoppingList, SHOPPING_GROUPS, shoppingListText } from '../utils/shoppingList';

export default function ShoppingListDrawer({
  isOpen,
  onClose,
  entries,
  haveKeys,
  onToggleHave,
  onSetHave,
  onRemoveEntry,
  onClearAll,
}) {
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const motion = useMotionState();
  useScrollLock(isOpen);
  useDialog({ isOpen, onClose, containerRef: dialogRef, closeOnEscape: true });
  useSwipeToClose({ isOpen, onClose, panelRef: dialogRef, direction: 'right' });

  const items = useMemo(() => mergeShoppingList(entries), [entries]);
  const grouped = useMemo(() => {
    const groups = new Map();
    items.forEach((item) => {
      const g = SHOPPING_GROUPS.includes(item.group) ? item.group : 'Other';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(item);
    });
    return [...groups.entries()].sort(
      (a, b) => SHOPPING_GROUPS.indexOf(a[0]) - SHOPPING_GROUPS.indexOf(b[0])
    );
  }, [items]);

  if (!isOpen) return null;

  const toBuy = items.filter((i) => !haveKeys.includes(i.key)).length;
  const staples = items.filter((i) => i.staple).map((i) => i.key);
  const text = shoppingListText(entries, items, haveKeys);

  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div data-motion={motion} className="fixed inset-0 z-50 flex justify-end">
      <div className="anim-backdrop fixed inset-0 bg-espresso/55" onClick={onClose} />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping list"
        className="anim-drawer relative z-10 w-full max-w-md bg-cream dark:bg-espresso border-l border-sand dark:border-umber h-full flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand dark:border-umber">
          <div className="flex items-center gap-2.5">
            <ShoppingBasket className="w-5 h-5 text-saffron" />
            <div>
              <h2 className="text-xl font-bold text-charcoal dark:text-cream">Shopping list</h2>
              <p className="text-sm text-taupe-600 dark:text-taupe-300">
                {entries.length === 0
                  ? 'Nothing added yet'
                  : `${toBuy} to buy · ${entries.length} ${entries.length === 1 ? 'recipe' : 'recipes'}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping list"
            className="p-2 rounded-full hover:bg-sand/60 dark:hover:bg-charcoal text-charcoal dark:text-cream cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {entries.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-sand dark:border-umber bg-white/70 dark:bg-charcoal/70">
              <div className="w-12 h-12 rounded-full bg-saffron/15 text-saffron flex items-center justify-center mx-auto mb-3">
                <ShoppingBasket className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-charcoal dark:text-cream mb-1">
                Your list is empty
              </h3>
              <p className="text-sm text-taupe-600 dark:text-taupe-300 max-w-xs mx-auto">
                Open a recipe, pick how many you are feeding, and tap <strong>Add to shopping list</strong>.
                Add several and the amounts are combined.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-full text-sm font-bold bg-saffron text-white hover:bg-saffron-hover transition-colors cursor-pointer"
              >
                Browse recipes
              </button>
            </div>
          ) : (
            <>
              <ul className="flex flex-wrap gap-1.5" aria-label="Recipes on this list">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    title={entry.title}
                    className="inline-flex items-center gap-1 max-w-full pl-3 pr-1 py-1 rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber text-sm"
                  >
                    <span className="font-semibold text-charcoal dark:text-cream truncate max-w-56">
                      {entry.title.split('|')[0].trim()}
                    </span>
                    <span className="shrink-0 text-taupe-500 dark:text-taupe-300">· serves {entry.servings}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveEntry(entry.id)}
                      aria-label={`Remove ${entry.title} from the list`}
                      className="p-1 rounded-full text-taupe-500 dark:text-taupe-300 hover:text-saffron cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSetHave(staples, !staples.every((k) => haveKeys.includes(k)))}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-leaf/60 text-sm font-bold text-leaf dark:text-leaf-light hover:bg-leaf/10 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                {staples.every((k) => haveKeys.includes(k))
                  ? 'Put the basics back on the list'
                  : 'I already have the basics (salt, oil, spices)'}
              </button>

              {grouped.map(([group, groupItems]) => (
                <section key={group} aria-label={group}>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400 mb-1.5">
                    {group}
                  </h3>
                  <ul className="space-y-1">
                    {groupItems.map((item) => {
                      const have = haveKeys.includes(item.key);
                      return (
                        <li key={item.key}>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={have}
                            onClick={() => onToggleHave(item.key)}
                            className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl border text-sm cursor-pointer ${
                              have
                                ? 'bg-leaf/10 border-transparent'
                                : 'bg-white dark:bg-charcoal border-sand dark:border-umber hover:border-saffron'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                have ? 'bg-leaf border-leaf text-white' : 'border-taupe-300 dark:border-taupe-400'
                              }`}
                            >
                              {have && <Check className="w-3 h-3" />}
                            </span>
                            <span className={`min-w-0 ${have ? 'line-through text-taupe-500' : 'text-charcoal dark:text-cream'}`}>
                              <strong className="tabular-nums text-saffron-ink dark:text-saffron">
                                {item.qty} {item.unit}
                              </strong>{' '}
                              {item.name}
                              {item.from.length > 1 && (
                                <span className="block text-sm text-taupe-500 dark:text-taupe-400 no-underline">
                                  Combined from {item.from.length} recipes
                                </span>
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>

        {entries.length > 0 && (
          <div className="p-4 border-t border-sand dark:border-umber grid grid-cols-[1fr_auto_auto] gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold bg-leaf text-white hover:bg-leaf/90"
            >
              <MessageCircle className="w-4 h-4" />
              Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyList}
              aria-label="Copy list"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full text-sm font-bold border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-leaf" /> : <Copy className="w-4 h-4" />}
              <span className="sr-only sm:not-sr-only">{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              aria-label="Clear the whole list"
              className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-full border border-sand dark:border-umber text-taupe-600 dark:text-taupe-300 hover:text-saffron hover:border-saffron cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
