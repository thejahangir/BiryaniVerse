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
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { POPULAR_SEARCH_SUGGESTIONS } from '../data/culinaryCompanion';
import { CATEGORIES } from '../utils/videoEnrichment';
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
    <header className="sticky top-0 z-40 border-b border-[#EADFCF] dark:border-[#352F29] bg-[#FFF8ED]/92 dark:bg-[#181512]/92 backdrop-blur-md transition-colors">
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
              className="flex items-center text-left group shrink-0 cursor-pointer dark:bg-[#FFF8ED] dark:px-2.5 dark:py-1 dark:rounded-xl transition-all"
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
                className="md:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22] truncate max-w-[110px] cursor-pointer"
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
                <Search className="w-4 h-4 text-[#85796D] dark:text-[#A3988C] absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search biryanis, chefs, regions, techniques..."
                  aria-label="Search BiryaniVerse"
                  className="w-full pl-10 pr-16 py-2 text-sm rounded-full bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#3A342D] text-[#24211E] dark:text-[#FFF8ED] placeholder:text-[#968A7E] focus:outline-none focus:ring-2 focus:ring-[#E58A22]/50 focus:border-[#E58A22] transition-all"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 p-1 rounded-full text-[#85796D] hover:text-[#24211E] dark:hover:text-[#FFF8ED] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="absolute right-3.5 px-1.5 py-0.5 text-[11px] rounded border border-[#EADFCF] dark:border-[#3A342D] bg-[#FFF8ED] dark:bg-[#181512] text-[#85796D] dark:text-[#A3988C]">
                    /
                  </kbd>
                )}
              </div>
            </form>

            {searchFocused && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] shadow-xl p-4 space-y-3 z-50">
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#85796D] dark:text-[#A3988C]">
                        <Clock className="w-3 h-3 text-[#E58A22]" />
                        Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={onClearRecentSearches}
                        className="text-[11px] font-semibold text-[#85796D] hover:text-[#E58A22] cursor-pointer"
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
                          className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredSuggestions.length > 0 && (
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#477447] dark:text-[#8CCF8C] mb-1.5">
                      <Sparkles className="w-3 h-3" />
                      Popular Cravings & Styles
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
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#477447]/10 text-[#477447] dark:bg-[#477447]/25 dark:text-[#8CCF8C] hover:bg-[#477447] hover:text-white transition-colors cursor-pointer"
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
              title="Biryani Passport & Cook Journal"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-semibold border border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#477447] transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-[#477447] dark:text-[#8CCF8C]" />
              <span className="hidden lg:inline">Passport</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C]">
                {cookedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSaved}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-semibold border border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
            >
              <Bookmark
                className={`w-4 h-4 ${
                  savedCount > 0 ? 'fill-[#E58A22] text-[#E58A22]' : 'text-[#E58A22]'
                }`}
              />
              <span>Saved</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22]">
                {savedCount}
              </span>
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
              className="p-2 sm:p-2.5 rounded-full border border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#E58A22]" />
              ) : (
                <Moon className="w-4 h-4 text-[#24211E]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search + Filter Pill Row (Clean Unified Strip) */}
        <div className="flex items-center gap-2 pb-2.5 md:hidden">
          <form onSubmit={handleFormSubmit} className="flex-1 min-w-0">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#85796D] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search biryanis, chefs, regions..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-full bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#3A342D] text-[#24211E] dark:text-[#FFF8ED] placeholder:text-[#968A7E] focus:outline-none focus:ring-2 focus:ring-[#E58A22]/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 p-1 text-[#85796D]"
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
                ? 'border-[#E58A22] bg-[#E58A22] text-white'
                : 'border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold bg-white text-[#E58A22]">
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
                      ? 'border-[#E58A22] text-[#C97110] dark:text-[#E58A22]'
                      : 'border-transparent text-[#6E645A] dark:text-[#B5AA9D] hover:text-[#24211E] dark:hover:text-[#FFF8ED]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 mb-1 shrink-0">
            <button
              type="button"
              onClick={onOpenAtlas}
              title="Interactive Biryani Atlas Map"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#477447] transition-colors cursor-pointer"
            >
              <Map className="w-3.5 h-3.5 text-[#477447] dark:text-[#8CCF8C]" />
              <span className="hidden lg:inline">Atlas</span>
            </button>

            <button
              type="button"
              onClick={onOpenDuel}
              title="Cook this or that"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-[#E58A22]" />
              <span className="hidden lg:inline">Tonight</span>
            </button>

            <button
              type="button"
              onClick={onOpenPantryMatcher}
              title="What's in My Kitchen? Matcher"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                pantryActive
                  ? 'border-[#477447] bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C]'
                  : 'border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#477447]'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5 text-[#E58A22]" />
              <span className="hidden lg:inline">In My Kitchen</span>
            </button>

            <button
              type="button"
              onClick={onOpenFilters}
              aria-label="Open filters panel"
              title="Filter & Display Options"
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
                activeFilterCount > 0
                  ? 'border-[#E58A22] bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22]'
                  : 'border-[#EADFCF] dark:border-[#3A342D] bg-white dark:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#E58A22]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-[#E58A22] text-white">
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
