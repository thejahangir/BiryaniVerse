import { useState } from 'react';
import { ArrowRight, ChefHat, Map, Scale, UtensilsCrossed } from 'lucide-react';

// Round "plates": still frames from videos in our own list (no title text on them).
// `zoom`/`focus` crop the frame so the subject fills the circle.
const PLATES = [
  { id: 'All', label: 'All', frame: 'W4i8TBbo4nM/mq1' },
  { id: 'Regional Styles', label: 'By region', frame: 'Dsyq7s0_uOU/mq1' },
  { id: 'Cooking Techniques', label: 'Cooking tips', frame: 'SbWGXcZTYzg/mq1' },
  { id: 'Street Food & Reviews', label: 'Famous shops', frame: '1PBMdOGIGcU/mq2' },
  { id: 'Documentaries', label: 'Stories', frame: 'prG1p2OH_OM/mq2', zoom: 1.35, focus: '50% 15%' },
];

const TONES = {
  saffron: {
    card: 'bg-saffron/12 border-saffron/35 hover:border-saffron',
    icon: 'bg-saffron text-white',
    ghost: 'text-saffron/15',
  },
  leaf: {
    card: 'bg-leaf/10 border-leaf/30 hover:border-leaf dark:bg-leaf/20',
    icon: 'bg-leaf text-white',
    ghost: 'text-leaf/15 dark:text-leaf-light/15',
  },
  plain: {
    card: 'bg-white border-sand hover:border-saffron dark:bg-charcoal dark:border-umber',
    icon: 'bg-charcoal text-cream dark:bg-cream dark:text-charcoal',
    ghost: 'text-charcoal/8 dark:text-cream/8',
  },
};

function Plate({ plate, active, onClick }) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="group flex flex-col items-center gap-2 rounded-2xl cursor-pointer"
    >
      {/* Thali: an outer rim, then the food */}
      <span
        className={`relative w-14 h-14 sm:w-[76px] sm:h-[76px] rounded-full p-[3px] sm:p-1 border-2 bg-white dark:bg-charcoal transition-all duration-300 ${
          active
            ? 'border-saffron shadow-md shadow-saffron/30 sm:scale-105'
            : 'border-sand dark:border-umber-light group-hover:border-saffron'
        }`}
      >
        <span className="flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-saffron/15 text-saffron">
          {failed ? (
            <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
          ) : (
            <img
              src={`https://i.ytimg.com/vi/${plate.frame}.jpg`}
              alt=""
              width="76"
              height="76"
              onError={() => setFailed(true)}
              style={{ scale: plate.zoom, transformOrigin: plate.focus }}
              className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-12"
            />
          )}
        </span>
      </span>
      <span
        className={`text-sm leading-tight text-center ${
          active
            ? 'font-bold text-saffron-ink dark:text-saffron'
            : 'font-semibold text-charcoal dark:text-cream'
        }`}
      >
        {plate.label}
      </span>
    </button>
  );
}

function ToolCard({ icon: Icon, title, text, tone, active, onClick }) {
  const t = TONES[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden shrink-0 snap-start w-[260px] md:w-auto flex items-center xl:items-start xl:flex-col gap-3 xl:gap-2 p-3 xl:p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${t.card} ${
        active ? 'ring-2 ring-leaf' : ''
      }`}
    >
      <Icon
        className={`absolute -right-3 -bottom-4 w-20 h-20 -rotate-12 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-0 ${t.ghost}`}
        aria-hidden="true"
      />
      <span className={`relative w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${t.icon}`}>
        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
      </span>
      <span className="relative min-w-0">
        <span className="flex items-center gap-1 text-sm font-bold text-charcoal dark:text-cream">
          {title}
          <ArrowRight
            className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
            aria-hidden="true"
          />
        </span>
        <span className="block text-sm leading-snug text-taupe-700 dark:text-taupe-200">{text}</span>
      </span>
    </button>
  );
}

/**
 * Start of the home page: round photo plates choose which videos to watch,
 * cards open the three kitchen tools. One row on wide screens, two on small.
 */
export default function BrowseMenu({
  activeCategory,
  onCategoryChange,
  pantryActive = false,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenAtlas,
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[auto_1fr] xl:gap-10 xl:items-center">
      <nav aria-label="Type of video" className="grid grid-cols-5 gap-1 items-start sm:gap-3 xl:grid-cols-[repeat(5,96px)]">
        {PLATES.map((plate) => (
          <Plate
            key={plate.id}
            plate={plate}
            active={activeCategory === plate.id}
            onClick={() => onCategoryChange(plate.id)}
          />
        ))}
      </nav>

      <div
        role="group"
        aria-label="Kitchen tools"
        className="-mx-4 px-4 scroll-px-4 flex gap-3 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible"
      >
        <ToolCard
          icon={ChefHat}
          tone="saffron"
          title="What can I cook?"
          text="Use what you have at home"
          active={pantryActive}
          onClick={onOpenPantryMatcher}
        />
        <ToolCard
          icon={Scale}
          tone="plain"
          title="Help me choose"
          text="Compare two biryanis"
          onClick={onOpenDuel}
        />
        <ToolCard
          icon={Map}
          tone="leaf"
          title="Biryani map"
          text="Tap a city, see its biryani"
          onClick={onOpenAtlas}
        />
      </div>
    </div>
  );
}
