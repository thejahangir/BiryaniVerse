import { Clock, SlidersHorizontal, X } from 'lucide-react';
import { PROTEIN_FILTERS, TOPIC_PILLS } from '../utils/videoEnrichment';

// Veg is already covered by the "Veg / Kathal" topic chip.
const PROTEIN_CHIPS = PROTEIN_FILTERS.filter(
  (p) => p !== 'All' && p !== 'Vegetarian / Jackfruit'
);

const DURATION_CHIPS = [
  { id: 'quick', label: 'Under 10 min' },
  { id: 'masterclass', label: '30 min+' },
];

function Chip({ active, onClick, children, tone = 'saffron' }) {
  const activeClass =
    tone === 'green'
      ? 'bg-[#477447] border-[#477447] text-white'
      : 'bg-[#E58A22] border-[#E58A22] text-white';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-1 h-9 px-3.5 rounded-full border text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
        active
          ? activeClass
          : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]'
      }`}
    >
      {children}
      {active && <X className="w-3.5 h-3.5" aria-hidden="true" />}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="shrink-0 w-px h-5 bg-[#EADFCF] dark:bg-[#352F29]" />;
}

/**
 * One-tap filters shown under the search bar: region/style topics, protein
 * and length. Tapping an active chip clears it. "More filters" opens the
 * full panel (language, sort, chef).
 */
export default function QuickFilterBar({
  selectedTopic,
  onTopicChange,
  selectedProtein,
  onProteinChange,
  selectedDuration,
  onDurationChange,
  moreFilterCount = 0,
  onOpenFilters,
}) {
  return (
    <div role="group" aria-label="Quick filters" className="-mx-4 sm:mx-0">
      <div className="flex items-center gap-2 overflow-x-auto pl-4 pr-10 sm:pl-0 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%-48px),transparent)]">
        {TOPIC_PILLS.map((topic) => (
          <Chip
            key={topic}
            active={selectedTopic === topic}
            onClick={() => onTopicChange(selectedTopic === topic ? '' : topic)}
          >
            {topic === 'Trending 500K+' ? 'Trending' : topic}
          </Chip>
        ))}

        <Divider />

        {PROTEIN_CHIPS.map((protein) => (
          <Chip
            key={protein}
            tone="green"
            active={selectedProtein === protein}
            onClick={() => onProteinChange(selectedProtein === protein ? 'All' : protein)}
          >
            {protein}
          </Chip>
        ))}

        <Divider />

        {DURATION_CHIPS.map(({ id, label }) => (
          <Chip
            key={id}
            active={selectedDuration === id}
            onClick={() => onDurationChange(selectedDuration === id ? 'all' : id)}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </Chip>
        ))}

        <button
          type="button"
          onClick={onOpenFilters}
          className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-dashed border-[#D9C9B2] dark:border-[#3A342D] text-sm font-semibold text-[#6E645A] dark:text-[#B5AA9D] hover:border-[#E58A22] hover:text-[#E58A22] cursor-pointer whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          More filters
          {moreFilterCount > 0 && (
            <span className="min-w-5 h-5 px-1 inline-flex items-center justify-center rounded-full bg-[#E58A22] text-white text-[11px] font-bold">
              {moreFilterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
