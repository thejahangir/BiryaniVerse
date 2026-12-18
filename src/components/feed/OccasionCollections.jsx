import { useMemo } from 'react';
import { CalendarHeart, CloudRain, Moon, PartyPopper, Users } from 'lucide-react';
import { sortedOccasions, statusLabel } from '../../data/occasions';

const ICONS = { eid: Moon, iftar: CalendarHeart, monsoon: CloudRain, wedding: PartyPopper };

/**
 * Calendar-aware collections (Eid, iftar, monsoon, wedding season), with
 * whatever is in season first. Tapping one filters the feed to it.
 */
export default function OccasionCollections({ videos, activeId, onSelect }) {
  const occasions = useMemo(
    () =>
      sortedOccasions().map((o) => ({ ...o, count: videos.filter(o.match).length })),
    [videos]
  );

  return (
    <section aria-labelledby="occasions-heading" className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="occasions-heading" className="font-serif text-lg sm:text-xl font-bold text-charcoal dark:text-cream">
          Cook for the occasion
        </h2>
        <span className="text-xs text-taupe-600 dark:text-taupe-300">Changes with the season</span>
      </div>
      <div className="-mx-4 sm:mx-0 flex gap-3 overflow-x-auto px-4 sm:px-0 pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {occasions.map((o) => {
          const Icon = ICONS[o.id] || CalendarHeart;
          const active = activeId === o.id;
          const inSeason = o.status.state === 'now';
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onSelect(active ? '' : o.id)}
              aria-pressed={active}
              className={`snap-start shrink-0 w-60 sm:w-auto sm:flex-1 text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-saffron border-saffron text-white'
                  : inSeason
                    ? 'bg-white dark:bg-charcoal border-saffron/60 hover:border-saffron'
                    : 'bg-white/70 dark:bg-charcoal/70 border-sand dark:border-umber hover:border-saffron'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    active ? 'bg-white/20 text-white' : 'bg-saffron/12 text-saffron'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : inSeason
                        ? 'bg-leaf text-white'
                        : 'bg-cream dark:bg-espresso text-taupe-600 dark:text-taupe-300'
                  }`}
                >
                  {statusLabel(o.status)}
                </span>
              </div>
              <h3 className={`mt-2.5 font-serif text-base font-bold ${active ? 'text-white' : 'text-charcoal dark:text-cream'}`}>
                {o.title}
              </h3>
              <p className={`text-xs leading-snug mt-0.5 ${active ? 'text-white/90' : 'text-taupe-600 dark:text-taupe-300'}`}>
                {o.blurb}
              </p>
              <p className={`mt-2 flex items-center gap-2 text-[11px] font-semibold ${active ? 'text-white' : 'text-taupe-700 dark:text-taupe-200'}`}>
                <span>
                  {o.count} {o.count === 1 ? 'video' : 'videos'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3" aria-hidden="true" />
                  Serves {o.servings}
                </span>
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
