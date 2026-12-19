import { RotateCcw, X } from 'lucide-react';
import { DURATION_LABELS, cookTimeLabel, tasteLabel } from '../../utils/filterVideos';
import { categoryLabel, topicLabel } from '../../utils/videoEnrichment';
import { getOccasion } from '../../data/occasions';

const STYLES = {
  saffron: 'bg-saffron/15 text-saffron-ink dark:text-saffron hover:bg-saffron/25',
  leaf: 'bg-leaf/15 text-leaf dark:text-leaf-light hover:bg-leaf/25',
  solid: 'bg-charcoal dark:bg-cream text-cream dark:text-charcoal',
  plain: 'bg-cream dark:bg-espresso border border-sand dark:border-umber hover:border-saffron',
};

/** The active filters as one-tap removable chips, with a result count. */
function getActiveChips(f) {
  const search = f.search.trim();
  return [
    f.category !== 'All' && { key: 'category', label: categoryLabel(f.category), style: 'saffron', patch: { category: 'All' } },
    f.collection && {
      key: 'collection',
      label: getOccasion(f.collection)?.title || f.collection,
      style: 'saffron',
      patch: { collection: '' },
    },
    f.topic && { key: 'topic', label: topicLabel(f.topic), style: 'leaf', patch: { topic: '' } },
    f.chef && { key: 'chef', label: `Chef: ${f.chef}`, style: 'solid', patch: { chef: '' } },
    f.protein !== 'All' && { key: 'protein', label: f.protein, style: 'plain', patch: { protein: 'All' } },
    f.language !== 'All' && { key: 'language', label: f.language, style: 'plain', patch: { language: 'All' } },
    f.duration !== 'all' && {
      key: 'duration',
      label: DURATION_LABELS[f.duration] || f.duration,
      style: 'plain',
      patch: { duration: 'all' },
    },
    f.cookTime && { key: 'cookTime', label: cookTimeLabel(f.cookTime), style: 'saffron', patch: { cookTime: '' } },
    f.taste && { key: 'taste', label: tasteLabel(f.taste), style: 'saffron', patch: { taste: '' } },
    f.mild && { key: 'mild', label: 'Mild only', style: 'leaf', patch: { mild: false } },
    search && { key: 'search', label: `“${search}”`, style: 'plain', patch: { search: '' } },
  ].filter(Boolean);
}

export default function ActiveFilterChips({ filterState, resultCount, onClearFilter, onResetAll }) {
  const chips = getActiveChips(filterState);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber text-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-taupe-600 dark:text-taupe-300 mr-1">
          {resultCount} {resultCount === 1 ? 'video' : 'videos'}:
        </span>
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => onClearFilter(chip.patch)}
            aria-label={`Remove filter ${chip.label}`}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${STYLES[chip.style]}`}
          >
            {chip.label}
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onResetAll}
        className="inline-flex items-center gap-1 font-bold text-saffron hover:underline cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" aria-hidden="true" />
        Clear all
      </button>
    </div>
  );
}
