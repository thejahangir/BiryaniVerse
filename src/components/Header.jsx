import {
  SlidersHorizontal,
  UserRound,
  X,
} from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { categoryLabel } from '../utils/videoEnrichment';
import NotificationBell from './NotificationBell';
import SearchBox from './SearchBox';

export default function Header({
  activeCategory,
  onHome,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  recentSearches = [],
  onSelectSuggestion,
  onClearRecentSearches,
  userName = '',
  isLoggedIn = false,
  onOpenProfile,
  notifications,
  readNotificationIds,
  onMarkAllNotificationsRead,
  onClearAllNotifications,
  onSelectVideo,
  activeFilterCount,
  onOpenFilters,
}) {
  const searchProps = {
    value: searchQuery,
    onChange: onSearchChange,
    onSubmit: onSearchSubmit,
    onPick: onSelectSuggestion,
    recentSearches,
    onClearRecent: onClearRecentSearches,
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sand dark:border-umber bg-cream/92 dark:bg-espresso/92 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between gap-2 sm:gap-5 h-14 sm:h-16">
          {/* Logo / Wordmark + Mobile Active Section Indicator */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onHome}
              aria-label="BiryaniVerse Home"
              className="flex items-center text-left group shrink-0 cursor-pointer dark:bg-cream dark:px-2.5 dark:py-1 dark:rounded-xl transition-all"
            >
              <img
                src={bvLogo}
                alt="BiryaniVerse"
                className="h-7 sm:h-9 w-auto object-contain group-hover:scale-[1.02] transition-transform"
              />
            </button>

            {activeCategory !== 'All' && (
              <button
                type="button"
                onClick={() => onCategoryChange('All')}
                title="Show all videos"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-bold bg-saffron/15 text-saffron-ink dark:text-saffron truncate max-w-[140px] md:max-w-none cursor-pointer"
              >
                <span className="truncate">{categoryLabel(activeCategory)}</span>
                <X className="w-2.5 h-2.5 shrink-0" />
              </button>
            )}
          </div>

          {/* Central Search Bar with Autocomplete & Recent Searches (Desktop) */}
          <SearchBox {...searchProps} slashShortcut className="flex-1 max-w-lg hidden md:block" />

          {/* Right Controls: Filters, Bell, Profile / Log in (theme lives in My profile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFilters}
              aria-label="Open filters panel"
              title="Filter and sort videos"
              className={`relative hidden md:inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full text-sm font-semibold border transition-colors shrink-0 cursor-pointer ${
                activeFilterCount > 0
                  ? 'border-saffron bg-saffron/15 text-saffron-ink dark:text-saffron'
                  : 'border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-saffron" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-xs font-bold bg-saffron text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <NotificationBell
              notifications={notifications}
              readIds={readNotificationIds}
              onMarkAllRead={onMarkAllNotificationsRead}
              onClearAll={onClearAllNotifications}
              onSelectVideo={onSelectVideo}
            />

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={isLoggedIn ? 'My profile' : 'Log in'}
              title={isLoggedIn ? 'My profile' : undefined}
              className={`hidden md:inline-flex items-center gap-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                isLoggedIn
                  ? 'p-0.5 border border-sand dark:border-umber-light bg-white dark:bg-charcoal hover:border-saffron'
                  : 'px-4 py-2 bg-saffron text-white hover:bg-saffron-hover'
              }`}
            >
              {isLoggedIn ? (
                <>
                  <span className="w-8 h-8 rounded-full bg-saffron text-white flex items-center justify-center text-sm font-bold">
                    {(userName.trim()[0] || '?').toUpperCase()}
                  </span>
                </>
              ) : (
                <>
                  <UserRound className="w-4 h-4" aria-hidden="true" />
                  Log in
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search + Filter Pill Row (Clean Unified Strip) */}
        <div className="flex items-center gap-2 pb-2.5 md:hidden">
          <SearchBox {...searchProps} className="flex-1 min-w-0" />

          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Open filters panel"
            className={`relative inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-bold border shrink-0 transition-colors cursor-pointer ${
              activeFilterCount > 0
                ? 'border-saffron bg-saffron text-white'
                : 'border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-xs font-bold bg-white text-saffron">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
