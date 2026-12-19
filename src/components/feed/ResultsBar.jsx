import { ArrowUpDown, ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/filterVideos';

/** How many videos there are, and in what order. A native picker, so phones show their own. */
export default function ResultsBar({ count, hasMore, sort, onSortChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm font-semibold text-charcoal dark:text-cream" aria-live="polite">
        {count}
        {hasMore ? '+' : ''} {count === 1 && !hasMore ? 'video' : 'videos'}
      </p>
      <span className="relative inline-flex items-center">
        <ArrowUpDown className="absolute left-3 w-3.5 h-3.5 text-saffron pointer-events-none" aria-hidden="true" />
        <select
          aria-label="Sort videos"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="appearance-none h-10 pl-8 pr-8 rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber hover:border-saffron text-sm font-semibold text-charcoal dark:text-cream cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-white text-charcoal dark:bg-charcoal dark:text-cream">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 w-3.5 h-3.5 text-saffron pointer-events-none" aria-hidden="true" />
      </span>
    </div>
  );
}
