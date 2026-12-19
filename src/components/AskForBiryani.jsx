import { useMemo, useState } from 'react';
import { ArrowRight, ChefHat, ChevronDown, Map, Scale } from 'lucide-react';
import { COOK_TIME_OPTIONS, TASTE_OPTIONS, matchesCooking } from '../utils/filterVideos';

/** One part of the bar: small question on top, answer below. The whole part is a native dropdown. */
function BarSelect({ label, value, options, onChange, className = '' }) {
  return (
    <label className={`relative flex-1 min-w-0 ${className}`}>
      <span className="absolute left-4 top-1.5 text-xs font-medium text-charcoal dark:text-sand pointer-events-none">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none w-full h-13 pl-4 pr-5 pt-5 pb-1 rounded-lg bg-transparent text-base leading-tight font-bold text-saffron-ink dark:text-saffron cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-white text-charcoal dark:bg-charcoal dark:text-cream">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 bottom-2 w-3.5 h-3.5 sm:right-4 sm:w-4 sm:h-4 text-saffron pointer-events-none" aria-hidden="true" />
    </label>
  );
}

function ToolLink({ icon: Icon, active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 min-h-9 text-sm font-semibold underline decoration-saffron/40 underline-offset-4 hover:decoration-saffron cursor-pointer ${
        active ? 'text-leaf dark:text-leaf-light' : 'text-charcoal dark:text-cream'
      }`}
    >
      <Icon className="w-4 h-4 text-saffron" aria-hidden="true" />
      {children}
    </button>
  );
}

/**
 * "Not sure what to make?" as one slim bar. The answer filters the feed by
 * real cooking time and spice; the three kitchen tools are links below on wider screens.
 */
export default function AskForBiryani({
  videos,
  canCount = true, // false while another tab's videos are loaded
  onShow,
  pantryActive = false,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenAtlas,
}) {
  const [cookTime, setCookTime] = useState('180');
  const [taste, setTaste] = useState('spicy');
  const count = useMemo(
    () => (canCount ? videos.filter((v) => matchesCooking(v, cookTime, taste)).length : null),
    [videos, canCount, cookTime, taste]
  );

  return (
    <section aria-labelledby="ask-heading">
      {/* The bar explains itself on a phone, so the heading is only read aloud there */}
      <h2 id="ask-heading" className="sr-only md:not-sr-only md:mb-1.5 md:pl-4 text-sm font-semibold text-charcoal dark:text-cream">
        Not sure what to make?
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onShow({ cookTime, taste });
        }}
        className="flex items-center rounded-full border-2 border-saffron/50 bg-white dark:bg-charcoal pr-1 shadow-sm shadow-saffron/15"
      >
        <BarSelect label="I have" value={cookTime} options={COOK_TIME_OPTIONS} onChange={setCookTime} />
        <span className="w-px h-8 bg-saffron/35" aria-hidden="true" />
        <BarSelect label="I like it" value={taste} options={TASTE_OPTIONS} onChange={setTaste} />
        <button
          type="submit"
          disabled={count === 0}
          className="group shrink-0 inline-flex items-center justify-center gap-1 h-11 min-w-24 px-3.5 sm:px-5 rounded-full bg-saffron text-white text-sm font-bold hover:bg-saffron-hover disabled:opacity-60 disabled:hover:bg-saffron transition-colors cursor-pointer disabled:cursor-default"
        >
          <span aria-live="polite">
            {count === 0 ? (
              <>
                None yet<span className="sr-only sm:not-sr-only">, try more time</span>
              </>
            ) : (
              <>
                Show <span className="sr-only sm:not-sr-only">me </span>
                {count}
                <span className="sr-only sm:not-sr-only"> {count === 1 ? 'video' : 'videos'}</span>
              </>
            )}
          </span>
          {count !== 0 && (
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          )}
        </button>
      </form>

      {/* Phones have these three in the bottom bar (MobileBottomNav) */}
      <div className="mt-1 hidden md:flex flex-wrap items-center gap-x-5 pl-4">
        <ToolLink icon={ChefHat} active={pantryActive} onClick={onOpenPantryMatcher}>
          Use what I have at home
        </ToolLink>
        <ToolLink icon={Scale} onClick={onOpenDuel}>
          Compare two biryanis
        </ToolLink>
        <ToolLink icon={Map} onClick={onOpenAtlas}>
          Open the map
        </ToolLink>
      </div>
    </section>
  );
}
