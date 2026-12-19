import { ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/filterVideos';
import CustomSelect, { SelectArrow } from '../CustomSelect';

/** How many videos there are, and in what order. */
export default function ResultsBar({ count, hasMore, sort, onSortChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm font-semibold text-charcoal dark:text-cream" aria-live="polite">
        {count}
        {hasMore ? '+' : ''} {count === 1 && !hasMore ? 'video' : 'videos'}
      </p>
      <CustomSelect
        label="Sort videos"
        value={sort}
        options={SORT_OPTIONS}
        onChange={onSortChange}
        className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber hover:border-saffron aria-expanded:border-saffron text-sm font-semibold text-charcoal dark:text-cream"
      >
        {({ label, open }) => (
          <>
            <ArrowUpDown className="w-3.5 h-3.5 text-saffron" aria-hidden="true" />
            {label}
            <SelectArrow open={open} className="w-3.5 h-3.5" />
          </>
        )}
      </CustomSelect>
    </div>
  );
}
