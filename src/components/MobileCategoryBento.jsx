import { Compass, Film, Flame, Sparkles, UtensilsCrossed } from 'lucide-react';

const CATEGORY_META = {
  All: {
    icon: Sparkles,
    subtitle: 'Full biryani feed',
  },
  'Regional Styles': {
    icon: Compass,
    subtitle: 'Hyderabadi, Lucknowi & more',
  },
  'Cooking Techniques': {
    icon: Flame,
    subtitle: 'Dum seal, birista & rice',
  },
  'Street Food & Reviews': {
    icon: UtensilsCrossed,
    subtitle: 'Iconic degs & food trails',
  },
  Documentaries: {
    icon: Film,
    subtitle: 'Origins & culinary history',
  },
};

export default function MobileCategoryBento({ activeCategory, onCategoryChange }) {
  const ordered = [
    'All',
    'Regional Styles',
    'Cooking Techniques',
    'Street Food & Reviews',
    'Documentaries',
  ];

  return (
    <section aria-label="Explore categories" className="md:hidden space-y-2">
      {/* Primary Full-Width "All" Card */}
      {(() => {
        const isActive = activeCategory === 'All';
        const Icon = CATEGORY_META.All.icon;
        return (
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
              isActive
                ? 'bg-[#E58A22] border-[#E58A22] text-white shadow-sm'
                : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-[#E58A22]/12 text-[#E58A22]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <div>
                <span className="text-sm font-bold block leading-tight">All</span>
                <span
                  className={`text-[11px] block ${
                    isActive ? 'text-white/85' : 'text-[#6E645A] dark:text-[#B5AA9D]'
                  }`}
                >
                  {CATEGORY_META.All.subtitle}
                </span>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-[#FFF8ED] dark:bg-[#181512] text-[#C97110] dark:text-[#E58A22]'
              }`}
            >
              {isActive ? 'Active' : 'Explore'}
            </span>
          </button>
        );
      })()}

      {/* Balanced 2x2 Bento Grid for the 4 Specialized Hubs */}
      <div className="grid grid-cols-2 gap-2">
        {ordered.slice(1).map((category) => {
          const isActive = activeCategory === category;
          const meta = CATEGORY_META[category];
          const Icon = meta.icon;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`flex flex-col justify-between gap-2 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#E58A22] border-[#E58A22] text-white shadow-sm'
                  : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#477447]/12 text-[#477447] dark:bg-[#477447]/25 dark:text-[#8CCF8C]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div>
                <span className="text-xs font-bold block leading-snug">
                  {category}
                </span>
                <span
                  className={`text-[10px] block mt-0.5 leading-tight ${
                    isActive ? 'text-white/85' : 'text-[#6E645A] dark:text-[#B5AA9D]'
                  }`}
                >
                  {meta.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
