import { useEffect, useState, useRef } from 'react';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import {
  Check,
  LayoutGrid,
  List,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DURATION_FILTERS,
  LANGUAGE_FILTERS,
  PROTEIN_FILTERS,
  TOPIC_PILLS,
} from '../utils/videoEnrichment';
import CustomSelect from './CustomSelect';

export default function FilterPanel({
  isOpen,
  onClose,
  activeCategory,
  onCategoryChange,
  selectedTopic,
  onTopicChange,
  selectedProtein,
  onProteinChange,
  selectedLanguage,
  onLanguageChange,
  selectedDuration,
  onDurationChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  resultCount,
  hasActiveFilters,
  onResetFilters,
}) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const dialogRef = useRef(null);
  useDialog({ isOpen, onClose, containerRef: dialogRef });
  useSwipeToClose({ isOpen, onClose, panelRef: dialogRef, direction: 'right' });

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#181512]/55 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Slide-in Right Filter Panel */}
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Filter and Sort Biryani Videos"
        className={`relative z-10 w-full max-w-md h-full flex flex-col bg-[#FFF8ED] dark:bg-[#181512] border-l border-[#EADFCF] dark:border-[#352F29] shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EADFCF] dark:border-[#352F29]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E58A22]/15 text-[#E58A22] flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#24211E] dark:text-[#FFF8ED] leading-tight">
                Filters & Display
              </h2>
              <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                Refine by region, protein, language & duration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter panel"
            className="p-2 rounded-full hover:bg-[#EADFCF]/60 dark:hover:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Utility Action Bar */}
        <div className="px-6 py-2.5 border-b border-[#EADFCF]/70 dark:border-[#352F29] bg-white/60 dark:bg-[#24211E]/60 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E463E] dark:text-[#CFC5B9] hover:text-[#E58A22] cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#477447]" />
                <span className="text-[#477447] dark:text-[#8CCF8C]">Filter link copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#E58A22]" />
                <span>Share filter URL</span>
              </>
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#E58A22] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all
            </button>
          )}
        </div>

        {/* Scrollable Filter Controls */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onCategoryChange(category)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E58A22] text-white shadow-xs'
                        : 'bg-white dark:bg-[#24211E] text-[#4E463E] dark:text-[#CFC5B9] border border-[#EADFCF] dark:border-[#352F29] hover:border-[#E58A22]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Regional Style / Topic */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2.5">
              Regional Style & Topic
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onTopicChange('')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedTopic === ''
                    ? 'bg-[#477447] text-white shadow-xs'
                    : 'bg-white dark:bg-[#24211E] text-[#4E463E] dark:text-[#CFC5B9] border border-[#EADFCF] dark:border-[#352F29] hover:border-[#477447]'
                }`}
              >
                All Styles
              </button>
              {TOPIC_PILLS.map((pill) => {
                const active = selectedTopic === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => onTopicChange(active ? '' : pill)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#477447] text-white shadow-xs'
                        : 'bg-white dark:bg-[#24211E] text-[#4E463E] dark:text-[#CFC5B9] border border-[#EADFCF] dark:border-[#352F29] hover:border-[#477447]'
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Protein Type */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2">
              Protein / Dish Type
            </label>
            <CustomSelect
              label="Protein / Dish Type"
              value={selectedProtein}
              options={PROTEIN_FILTERS}
              onChange={onProteinChange}
            />
          </div>

          {/* Language */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2">
              Language
            </label>
            <CustomSelect
              label="Language"
              value={selectedLanguage}
              options={LANGUAGE_FILTERS}
              onChange={onLanguageChange}
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2">
              Video Duration
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DURATION_FILTERS.map((d) => {
                const active = selectedDuration === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onDurationChange(d.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E58A22]/15 border-[#E58A22] text-[#C97110] dark:text-[#E58A22]'
                        : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9] hover:border-[#E58A22]/60'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort & Layout Row */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#EADFCF]/70 dark:border-[#352F29]">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2">
                Sort Order
              </label>
              <CustomSelect
                label="Sort Order"
                value={sortBy}
                openUp
                options={[
                  { value: 'latest', label: 'Latest' },
                  { value: 'views', label: 'Most Viewed' },
                  { value: 'duration', label: 'Duration' },
                ]}
                onChange={onSortChange}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-2">
                View Layout
              </label>
              <div
                role="group"
                aria-label="View layout"
                className="grid grid-cols-2 rounded-xl border border-[#EADFCF] dark:border-[#352F29] bg-white dark:bg-[#24211E] p-1"
              >
                <button
                  type="button"
                  onClick={() => onViewModeChange('grid')}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#E58A22] text-white'
                      : 'text-[#6E645A] dark:text-[#B5AA9D] hover:text-[#24211E] dark:hover:text-[#FFF8ED]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange('list')}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#E58A22] text-white'
                      : 'text-[#6E645A] dark:text-[#B5AA9D] hover:text-[#24211E] dark:hover:text-[#FFF8ED]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="p-5 border-t border-[#EADFCF] dark:border-[#352F29] bg-white/90 dark:bg-[#24211E]/90">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-full text-sm font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white shadow-sm transition-colors cursor-pointer"
          >
            Show {resultCount} {resultCount === 1 ? 'Video' : 'Videos'}
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
}
