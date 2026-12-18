import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  ChefHat,
  Clock,
  Map,
  Moon,
  Scale,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { POPULAR_SEARCH_SUGGESTIONS } from '../data/culinaryCompanion';
import { CATEGORIES, categoryLabel } from '../utils/videoEnrichment';
import NotificationBell from './NotificationBell';

export default function Header({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  recentSearches = [],
  onSelectSuggestion,
  onClearRecentSearches,
  savedCount,
  onOpenSaved,
  cookedCount = 0,
  onOpenPassport,
  onOpenAtlas,
  onOpenPantryMatcher,
  onOpenDuel,
  pantryActive = false,
  darkMode,
  onToggleDarkMode,
  notifications,
  readNotificationIds,
  onMarkAllNotificationsRead,
  onClearAllNotifications,
  onSelectVideo,
  activeFilterCount,
  onOpenFilters,
  shoppingCount = 0,
  onOpenShoppingList,
}) {
  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
      }
    };
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
    setSearchFocused(false);
  };

  const filteredSuggestions = POPULAR_SEARCH_SUGGESTIONS.filter((s) =>
    !searchQuery.trim() ? true : s.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <header className="sticky top-0 z-40 border-b border-sand dark:border-umber bg-cream/92 dark:bg-espresso/92 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between gap-2 sm:gap-5 h-14 sm:h-16">
          {/* Logo / Wordmark + Mobile Active Section Indicator */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
              }}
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
                title="Clear active section"
                className="md:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-saffron/15 text-saffron-ink dark:text-saffron truncate max-w-[110px] cursor-pointer"
              >
                <span className="truncate">{activeCategory}</span>
                <X className="w-2.5 h-2.5 shrink-0" />
              </button>
            )}
          </div>

          {/* Central Search Bar with Autocomplete & Recent Searches (Desktop) */}
          <div ref={searchBoxRef} className="flex-1 max-w-lg hidden md:block relative">
            <form onSubmit={handleFormSubmit}>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-taupe-500 dark:text-taupe-400 absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search biryani, chef or city…"
                  aria-label="Search BiryaniVerse"
                  className="w-full pl-10 pr-16 py-2 text-sm rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber-light text-charcoal dark:text-cream placeholder:text-taupe-450 focus:outline-none focus:ring-2 focus:ring-saffron/50 focus:border-saffron transition-all"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 p-1 rounded-full text-taupe-500 hover:text-charcoal dark:hover:text-cream cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="absolute right-3.5 px-1.5 py-0.5 text-[11px] rounded border border-sand dark:border-umber-light bg-cream dark:bg-espresso text-taupe-500 dark:text-taupe-400">
                    /
                  </kbd>
                )}
              </div>
            </form>

            {searchFocused && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber shadow-xl p-4 space-y-3 z-50">
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400">
                        <Clock className="w-3 h-3 text-saffron" />
                        Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={onClearRecentSearches}
                        className="text-[11px] font-semibold text-taupe-500 hover:text-saffron cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            onSelectSuggestion(term);
                            setSearchFocused(false);
                          }}
                          className="px-2.5 py-1 rounded-full text-xs font-medium bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredSuggestions.length > 0 && (
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-leaf dark:text-leaf-light mb-1.5">
                      <Sparkles className="w-3 h-3" />
                      Popular searches
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {filteredSuggestions.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            onSelectSuggestion(item);
                            setSearchFocused(false);
                          }}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-leaf/10 text-leaf dark:bg-leaf/25 dark:text-leaf-light hover:bg-leaf hover:text-white transition-colors cursor-pointer"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Controls: Desktop Passport & Saved + Bell & Dark Mode */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPassport}
              title="My cooking: biryanis you have made and your notes"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-semibold border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-leaf transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-leaf dark:text-leaf-light" />
              <span className="hidden lg:inline">My cooking</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-leaf/15 text-leaf dark:text-leaf-light">
                {cookedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSaved}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-semibold border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
            >
              <Bookmark
                className={`w-4 h-4 ${
                  savedCount > 0 ? 'fill-saffron text-saffron' : 'text-saffron'
                }`}
              />
              <span>Saved</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-saffron/15 text-saffron-ink dark:text-saffron">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenShoppingList}
              aria-label={`Shopping list${shoppingCount ? `, ${shoppingCount} ${shoppingCount === 1 ? 'recipe' : 'recipes'}` : ''}`}
              title="Shopping list"
              className="relative p-2 sm:p-2.5 rounded-full border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
            >
              <ShoppingBasket className="w-4 h-4 text-saffron" />
              {shoppingCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-saffron text-white text-[10px] font-bold flex items-center justify-center">
                  {shoppingCount}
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
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to warm dark mode'}
              title={darkMode ? 'Warm Cream Light Mode' : 'Espresso Dark Mode'}
              className="p-2 sm:p-2.5 rounded-full border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-saffron" />
              ) : (
                <Moon className="w-4 h-4 text-charcoal" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search + Filter Pill Row (Clean Unified Strip) */}
        <div className="flex items-center gap-2 pb-2.5 md:hidden">
          <form onSubmit={handleFormSubmit} className="flex-1 min-w-0">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-taupe-500 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search biryani, chef or city…"
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-full bg-white dark:bg-charcoal border border-sand dark:border-umber-light text-charcoal dark:text-cream placeholder:text-taupe-450 focus:outline-none focus:ring-2 focus:ring-saffron/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 p-1 text-taupe-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Open filters panel"
            className={`relative inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border shrink-0 transition-colors cursor-pointer ${
              activeFilterCount > 0
                ? 'border-saffron bg-saffron text-white'
                : 'border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold bg-white text-saffron">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Desktop Category Tabs + Atlas / Kitchen Matcher / Filters */}
        <div className="hidden md:flex items-center justify-between gap-2 -mb-px">
          <nav
            aria-label="Biryani categories"
            className="flex items-center gap-2 flex-1"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-saffron text-saffron-ink dark:text-saffron'
                      : 'border-transparent text-taupe-600 dark:text-taupe-300 hover:text-charcoal dark:hover:text-cream'
                  }`}
                >
                  {categoryLabel(category)}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 mb-1 shrink-0">
            <button
              type="button"
              onClick={onOpenAtlas}
              title="Biryani map of India: tap a city to see its biryani"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-leaf transition-colors cursor-pointer"
            >
              <Map className="w-3.5 h-3.5 text-leaf dark:text-leaf-light" />
              <span className="hidden lg:inline">Biryani map</span>
            </button>

            <button
              type="button"
              onClick={onOpenDuel}
              title="Can't decide? Compare two biryanis and pick one"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-saffron" />
              <span className="hidden lg:inline">Help me choose</span>
            </button>

            <button
              type="button"
              onClick={onOpenPantryMatcher}
              title="Tell us what you have at home and we'll suggest a biryani"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                pantryActive
                  ? 'border-leaf bg-leaf/15 text-leaf dark:text-leaf-light'
                  : 'border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-leaf'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5 text-saffron" />
              <span className="hidden lg:inline">What can I cook?</span>
            </button>

            <button
              type="button"
              onClick={onOpenFilters}
              aria-label="Open filters panel"
              title="Filter & Display Options"
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
                activeFilterCount > 0
                  ? 'border-saffron bg-saffron/15 text-saffron-ink dark:text-saffron'
                  : 'border-sand dark:border-umber-light bg-white dark:bg-charcoal text-charcoal dark:text-cream hover:border-saffron'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-saffron" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-saffron text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
