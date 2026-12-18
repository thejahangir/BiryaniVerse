import { useMemo } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { ATLAS_REGIONS } from '../data/culinaryCompanion';
import { ATLAS_OUTLINE } from '../data/atlasShape';
import { getRegionTheme } from '../data/regionThemes';

const videoText = (v) => `${v.title} ${v.description || ''}`.toLowerCase();

/**
 * Which Atlas pin a cooked video belongs to. Regions with more than one pin
 * (Mughlai: Delhi and Karachi; Ambur and Dindigul) are told apart by the
 * city name in the video; otherwise the first pin is used.
 */
export function pinForVideo(video) {
  const text = videoText(video);
  const named = ATLAS_REGIONS.find(
    (r) => text.includes(r.city.toLowerCase()) || text.includes(r.topicFilter.toLowerCase())
  );
  if (named && (named.regionKey === video.region || named.regionKey === 'Other')) return named;
  return ATLAS_REGIONS.find((r) => r.regionKey === video.region) || null;
}

/** Atlas pins that fill in as you cook, joined by your route so far. */
export default function PassportMap({ cookedVideos, onExplore }) {
  const { visited, route, next } = useMemo(() => {
    const order = [];
    cookedVideos.forEach((v) => {
      const pin = pinForVideo(v);
      if (pin && !order.includes(pin)) order.push(pin);
    });
    const last = order[order.length - 1];
    const remaining = ATLAS_REGIONS.filter((r) => !order.includes(r));
    // Prefer a style you have not cooked yet over another city of the same one
    const doneKeys = new Set(order.map((p) => p.regionKey));
    const fresh = remaining.filter((r) => r.regionKey !== 'Other' && !doneKeys.has(r.regionKey));
    const pool = fresh.length ? fresh : remaining;
    let nextPin = null;
    if (!last) nextPin = ATLAS_REGIONS.find((r) => r.id === 'hyderabad');
    else if (pool.length) {
      nextPin = pool.reduce((best, r) =>
        Math.hypot(r.x - last.x, r.y - last.y) < Math.hypot(best.x - last.x, best.y - last.y) ? r : best
      );
    }
    return { visited: new Set(order.map((p) => p.id)), route: order, next: nextPin };
  }, [cookedVideos]);

  return (
    <div className="rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden">
      <div className="px-4 pt-4 flex items-baseline justify-between gap-2">
        <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream flex items-center gap-2">
          <MapPin className="w-4 h-4 text-saffron" aria-hidden="true" />
          Your biryani map
        </h3>
        <span className="text-xs font-semibold text-taupe-600 dark:text-taupe-300">
          {visited.size} of {ATLAS_REGIONS.length} cities
        </span>
      </div>

      <svg
        viewBox="30 14 340 432"
        className="w-full max-h-72 h-auto"
        role="img"
        aria-label={`Map of ${visited.size} biryani cities you have cooked from`}
      >
        <path
          d={ATLAS_OUTLINE}
          className="fill-cream dark:fill-espresso stroke-sand dark:stroke-umber-light"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {route.length > 1 && (
          <polyline
            points={route.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            className="stroke-saffron"
            strokeWidth="2.5"
            strokeDasharray="2 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {next && route.length > 0 && (
          <line
            x1={route[route.length - 1].x}
            y1={route[route.length - 1].y}
            x2={next.x}
            y2={next.y}
            className="stroke-taupe-400"
            strokeWidth="1.5"
            strokeDasharray="3 5"
          />
        )}
        {ATLAS_REGIONS.map((pin) => {
          const done = visited.has(pin.id);
          const isNext = next?.id === pin.id;
          const theme = getRegionTheme(pin.regionKey);
          return (
            <g key={pin.id} transform={`translate(${pin.x}, ${pin.y})`}>
              {isNext && <circle r="14" className="fill-saffron/20 animate-pulse" />}
              <circle
                r={done ? 9 : 6}
                fill={done ? theme.accent : 'transparent'}
                className={done ? 'stroke-white dark:stroke-espresso' : isNext ? 'stroke-saffron' : 'stroke-taupe-400 dark:stroke-taupe-500'}
                strokeWidth={done ? 2.5 : 2}
                strokeDasharray={done ? undefined : '2.5 2.5'}
              />
              {done && (
                <path d="M-3.5 0 L-1 2.8 L3.8 -2.6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {(done || isNext) && (
              <text
                x={pin.x > 180 ? 13 : -13}
                y={5}
                textAnchor={pin.x > 180 ? 'start' : 'end'}
                className={`text-[15px] font-bold ${done ? 'fill-charcoal dark:fill-cream' : 'fill-taupe-500 dark:fill-taupe-400'}`}
              >
                {pin.city}
              </text>
              )}
              <title>{pin.city}</title>
            </g>
          );
        })}
      </svg>

      {next && (
        <div className="m-3 mt-0 p-3 rounded-xl bg-cream dark:bg-espresso border border-sand dark:border-umber flex items-center gap-3">
          <Compass className="w-5 h-5 text-saffron shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400">
              {route.length ? 'Next destination' : 'Start your journey'}
            </p>
            <p className="text-sm font-bold text-charcoal dark:text-cream">
              {next.city} <span className="font-normal text-taupe-600 dark:text-taupe-300">· {next.rice}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExplore(next)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-saffron text-white hover:bg-saffron-hover cursor-pointer"
          >
            Find a recipe
          </button>
        </div>
      )}
    </div>
  );
}
