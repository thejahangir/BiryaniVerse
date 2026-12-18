import { SearchX, X } from 'lucide-react';

function youtubeSearchUrl(query) {
  const q = /\bbiryani\b/i.test(query) ? query : `biryani ${query}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

/**
 * Shown when no video matches. `suggestions` come from suggestFilterRemovals():
 * each is { key, label, count, patch } — the result count if that one filter
 * were removed.
 */
export default function FeedEmptyState({ searchQuery, suggestions, onApplySuggestion, onResetAll }) {
  const query = searchQuery.trim();

  return (
    <div
      role="status"
      className="text-center py-14 px-6 rounded-3xl bg-white dark:bg-charcoal border border-sand dark:border-umber"
    >
      <div className="w-14 h-14 rounded-full bg-saffron/15 text-saffron flex items-center justify-center mx-auto mb-4">
        <SearchX className="w-7 h-7" aria-hidden="true" />
      </div>
      <h2 className="font-serif text-xl font-bold text-charcoal dark:text-cream mb-2">
        {query ? `No videos for “${query}”` : 'No videos match these filters'}
      </h2>
      <p className="text-sm text-taupe-600 dark:text-taupe-300 max-w-md mx-auto">
        {suggestions.length > 0
          ? 'Try removing one filter:'
          : query
            ? 'Nothing matched in our hand-picked videos or live YouTube results. Check the spelling or try a shorter search.'
            : 'Nothing in the feed matches this combination yet.'}
      </p>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {suggestions.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => onApplySuggestion(s.patch)}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-semibold bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-saffron-ink dark:text-saffron" aria-hidden="true" />
              Remove {s.label}
              <span className="text-xs font-medium text-taupe-600 dark:text-taupe-300">
                · {s.count} {s.count === 1 ? 'video' : 'videos'}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-6">
        <button
          type="button"
          onClick={onResetAll}
          className="px-5 py-2.5 rounded-full text-sm font-bold bg-saffron text-white hover:bg-saffron-hover transition-colors cursor-pointer"
        >
          Clear all filters
        </button>
        {query && (
          <a
            href={youtubeSearchUrl(query)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-saffron-ink dark:text-saffron hover:underline"
          >
            Search YouTube instead ↗
          </a>
        )}
      </div>
    </div>
  );
}
