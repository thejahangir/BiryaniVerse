import { scrollBehavior } from '../utils/motion';
import { useEffect, useRef } from 'react';
import { Compass, Film, Flame, Sparkles, UtensilsCrossed } from 'lucide-react';

const CATEGORIES = [
  { id: 'All', label: 'All', icon: Sparkles },
  { id: 'Regional Styles', label: 'Regional', icon: Compass },
  { id: 'Cooking Techniques', label: 'Techniques', icon: Flame },
  { id: 'Street Food & Reviews', label: 'Street Food', icon: UtensilsCrossed },
  { id: 'Documentaries', label: 'Documentaries', icon: Film },
];

/**
 * Mobile-only category switcher: one horizontally scrollable row of chips,
 * so the feed starts higher on small screens.
 */
export default function MobileCategoryBento({ activeCategory, onCategoryChange }) {
  const rowRef = useRef(null);
  const activeRef = useRef(null);

  // Keep the selected chip visible when it changes (e.g. from a footer link),
  // scrolling only the chip row, never the page.
  useEffect(() => {
    const row = rowRef.current;
    const chip = activeRef.current;
    if (!row || !chip) return;
    const target = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, target), behavior: scrollBehavior() });
  }, [activeCategory]);

  return (
    <nav aria-label="Explore categories" className="md:hidden -mx-4">
      <div ref={rowRef} className="relative flex gap-2 overflow-x-auto pl-4 pr-10 py-0.5 snap-x scroll-pl-4 [mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const isActive = activeCategory === id;
          return (
            <button
              key={id}
              ref={isActive ? activeRef : null}
              type="button"
              onClick={() => onCategoryChange(id)}
              aria-pressed={isActive}
              className={`snap-start shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#E58A22] border-[#E58A22] text-white shadow-sm'
                  : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED]'
              }`}
            >
              <Icon
                className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#E58A22]'}`}
                aria-hidden="true"
              />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
