import { useLayoutEffect, useMemo, useRef } from 'react';
import { Users, X } from 'lucide-react';
import { sortedOccasions, statusLabel } from '../../data/occasions';
import { Reveal } from '../Presence';
import OccasionScene from './OccasionScene';

/**
 * Calendar-aware collections (Eid, iftar, rainy days, weddings) as palace
 * windows, whatever is in season first. Tapping one filters the feed to it.
 */
export default function OccasionCollections({ videos, activeId, onSelect }) {
  const occasions = useMemo(
    () => sortedOccasions().map((o) => ({ ...o, count: videos.filter(o.match).length })),
    [videos]
  );
  const chosen = occasions.find((o) => o.id === activeId);

  // Choosing or clearing hides or shows "Today's pick" above this section.
  // Scroll by the same amount so the pictures stay under the finger.
  const sectionRef = useRef(null);
  const topBefore = useRef(null);
  const choose = (id) => {
    topBefore.current = sectionRef.current.getBoundingClientRect().top;
    onSelect(id);
  };
  useLayoutEffect(() => {
    if (topBefore.current === null) return;
    const moved = sectionRef.current.getBoundingClientRect().top - topBefore.current;
    topBefore.current = null;
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
  }, [activeId]);

  return (
    <section ref={sectionRef} aria-labelledby="occasions-heading">
      <h2 id="occasions-heading" className="text-lg sm:text-xl font-bold text-charcoal dark:text-cream">
        Cook for the occasion
      </h2>

      <div className="mt-2.5 grid grid-cols-4 gap-2 sm:gap-3">
        {occasions.map((o) => {
          const active = activeId === o.id;
          const inSeason = o.status.state === 'now';
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => choose(active ? '' : o.id)}
              aria-pressed={active}
              className={`group min-w-0 flex flex-col lg:flex-row items-center lg:gap-4 lg:p-3 lg:rounded-2xl lg:border text-center lg:text-left text-charcoal dark:text-cream cursor-pointer transition-colors ${
                active
                  ? 'lg:bg-saffron/15 lg:border-saffron'
                  : 'lg:bg-white lg:dark:bg-charcoal lg:border-sand lg:dark:border-umber lg:hover:border-saffron'
              }`}
            >
              <span className="relative w-full max-w-24 lg:w-22 shrink-0">
                <OccasionScene
                  id={o.id}
                  active={active}
                  className={`w-full transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-active:scale-95 ${
                    active ? 'drop-shadow-[0_4px_10px_rgb(229_138_34/.45)]' : ''
                  }`}
                />
                {inSeason && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/3 px-2 rounded-full bg-leaf text-white text-xs font-bold leading-5 whitespace-nowrap ring-2 ring-cream dark:ring-espresso">
                    Now
                  </span>
                )}
              </span>

              <span className="mt-2 lg:mt-0 min-w-0 max-w-full">
                <span
                  className={`block text-sm leading-tight lg:text-base lg:leading-snug ${
                    active ? 'font-bold text-saffron-ink dark:text-saffron' : 'font-bold'
                  }`}
                >
                  <span className="lg:hidden">{o.shortTitle}</span>
                  <span className="hidden lg:inline">{o.title}</span>
                </span>
                <span className="hidden lg:block text-sm leading-snug">{o.blurb}</span>
                <span className="block mt-0.5 lg:mt-1 text-xs whitespace-nowrap lg:font-bold">
                  {inSeason ? `${o.count} ${o.count === 1 ? 'video' : 'videos'}` : statusLabel(o.status)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* What the chosen occasion does, with a way back */}
      <Reveal
        show={Boolean(chosen)}
        className="anim-pop origin-top mt-3 flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-2xl bg-saffron/15 text-sm text-charcoal dark:text-cream"
      >
        <Users className="w-5 h-5 shrink-0 text-saffron-ink dark:text-saffron" aria-hidden="true" />
        <p className="flex-1 leading-snug">
          <span className="lg:hidden">{chosen?.blurb} </span>
          <span className="font-bold">Recipe amounts are set for {chosen?.servings} people.</span>
        </p>
        <button
          type="button"
          onClick={() => choose('')}
          aria-label={`Stop showing only ${chosen?.title}`}
          className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-saffron/20 cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </Reveal>
    </section>
  );
}
