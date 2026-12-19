import { useMemo, useState } from 'react';
import { ArrowRight, ChefHat, ChevronDown, Map, Scale } from 'lucide-react';
import { COOK_TIME_OPTIONS, TASTE_OPTIONS, matchesCooking } from '../utils/filterVideos';

/** A dropdown that reads as part of the sentence. Native, so phones show their own picker. */
function WordSelect({ label, value, options, onChange }) {
  return (
    <span className="relative inline-flex items-center">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none [field-sizing:content] max-w-full h-10 pl-2 pr-5 sm:pl-3 sm:pr-8 rounded-xl bg-white dark:bg-charcoal border-2 border-saffron/50 hover:border-saffron text-saffron-ink dark:text-saffron font-bold cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-white text-charcoal dark:bg-charcoal dark:text-cream">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-1 sm:right-2.5 w-3.5 h-3.5 sm:w-4 sm:h-4 text-saffron pointer-events-none" aria-hidden="true" />
    </span>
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
 * "Not sure what to make?" asked as one sentence. The answer filters the feed
 * by real cooking time and spice; the three kitchen tools are links below on wider screens.
 */
export default function AskForBiryani({
  videos,
  onShow,
  pantryActive = false,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenAtlas,
}) {
  const [cookTime, setCookTime] = useState('180');
  const [taste, setTaste] = useState('spicy');
  const count = useMemo(
    () => videos.filter((v) => matchesCooking(v, cookTime, taste)).length,
    [videos, cookTime, taste]
  );

  return (
    <section
      aria-labelledby="ask-heading"
      className="rounded-2xl sm:rounded-3xl border border-saffron/35 bg-gradient-to-br from-saffron/15 to-saffron/5 p-3 sm:px-5 sm:py-3.5"
    >
      <h2 id="ask-heading" className="text-sm font-semibold text-charcoal dark:text-cream">
        Not sure what to make?
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onShow({ cookTime, taste });
        }}
        className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2"
      >
        <p className="flex flex-wrap items-center gap-x-1 gap-y-2 sm:gap-x-2 text-base sm:text-lg font-bold text-charcoal dark:text-cream">
          I have
          <WordSelect label="How much time do you have?" value={cookTime} options={COOK_TIME_OPTIONS} onChange={setCookTime} />
          <span>
            <span className="sm:hidden">&amp;</span><span className="hidden sm:inline">and I</span> like it
          </span>
          <WordSelect label="How spicy?" value={taste} options={TASTE_OPTIONS} onChange={setTaste} />
        </p>
        <button
          type="submit"
          disabled={count === 0}
          className="group inline-flex items-center justify-center gap-1.5 h-10 px-5 w-full sm:w-auto rounded-full bg-saffron text-white text-sm font-bold hover:bg-saffron-hover disabled:opacity-60 disabled:hover:bg-saffron transition-colors cursor-pointer disabled:cursor-default"
        >
          <span aria-live="polite">
            {count === 0 ? 'None yet, try more time' : `Show me ${count} ${count === 1 ? 'video' : 'videos'}`}
          </span>
          {count > 0 && (
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          )}
        </button>
      </form>

      {/* Phones have these three in the bottom bar (MobileBottomNav) */}
      <div className="mt-1 hidden md:flex flex-wrap items-center gap-x-5">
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
