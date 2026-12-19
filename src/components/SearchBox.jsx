import { useEffect, useRef, useState } from 'react';
import { Clock, Search, Sparkles, X } from 'lucide-react';
import { Reveal } from './Presence';
import { POPULAR_SEARCH_SUGGESTIONS } from '../data/culinaryCompanion';
import { fold, splitWords } from '../utils/biryaniWords';

/** "kolk" finds "Kolkata Aloo"; spelling differences are forgiven. */
function startsLike(suggestion, query) {
  const typed = splitWords(query).map(fold);
  const words = splitWords(suggestion).map(fold);
  return typed.every((t) => words.some((w) => w.startsWith(t)));
}

function SuggestionGroup({ icon: Icon, title, items, onPick, onClear }) {
  if (items.length === 0) return null;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-charcoal dark:text-cream">
          <Icon className="w-3.5 h-3.5 text-saffron" aria-hidden="true" />
          {title}
        </span>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="px-2 py-1 -my-1 text-sm font-semibold text-saffron-ink dark:text-saffron cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPick(item)}
            className="h-9 px-3 rounded-full text-sm font-semibold bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Search field with recent and popular searches. Used in the phone and the wide header. */
export default function SearchBox({
  value,
  onChange,
  onSubmit,
  onPick,
  recentSearches = [],
  onClearRecent,
  slashShortcut = false,
  className = '',
}) {
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (slashShortcut && e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    const onOutside = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [slashShortcut]);

  const typed = value.trim();
  const fits = (s) => !typed || (s.toLowerCase() !== typed.toLowerCase() && startsLike(s, typed));
  const recent = recentSearches.filter(fits);
  const popular = POPULAR_SEARCH_SUGGESTIONS.filter((s) => fits(s) && !recent.includes(s));

  // Done choosing: hide the list and the phone's keyboard
  const finish = () => {
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(value);
          finish();
        }}
      >
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-taupe-500 dark:text-taupe-300 absolute left-3.5 pointer-events-none" aria-hidden="true" />
          {/* 16px on phones: anything smaller makes iPhones zoom in */}
          <input
            ref={inputRef}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
            }}
            placeholder="Search biryani or chef"
            aria-label="Search biryani, chef or city"
            className="w-full h-10 pl-10 pr-10 text-base md:text-sm rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber-light text-charcoal dark:text-cream placeholder:text-taupe-450 dark:placeholder:text-taupe-400 focus:outline-none focus:ring-2 focus:ring-saffron/50 focus:border-saffron transition-all"
          />
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-1 w-9 h-9 flex items-center justify-center rounded-full text-charcoal dark:text-taupe-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            slashShortcut && (
              <kbd className="absolute right-3.5 px-1.5 py-0.5 text-xs rounded border border-sand dark:border-umber-light bg-cream dark:bg-espresso text-taupe-500 dark:text-taupe-400">
                /
              </kbd>
            )
          )}
        </div>
      </form>

      <Reveal
        show={open && recent.length + popular.length > 0}
        className="anim-pop origin-top absolute left-0 w-[calc(100vw-28px)] md:w-full mt-2 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber shadow-xl p-4 space-y-4 z-50"
      >
        {[
          { title: 'Recent searches', icon: Clock, items: recent, onClear: typed ? undefined : onClearRecent },
          { title: 'Popular searches', icon: Sparkles, items: popular },
        ].map((group) => (
          <SuggestionGroup
            key={group.title}
            {...group}
            onPick={(item) => {
              onPick(item);
              finish();
            }}
          />
        ))}
      </Reveal>
    </div>
  );
}
