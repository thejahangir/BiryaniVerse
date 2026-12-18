import { scrollBehavior } from '../utils/motion';
import { Bookmark, Compass, Download, Globe2, Scale, UtensilsCrossed } from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { CATEGORIES } from '../utils/videoEnrichment';

export default function Footer({
  onCategoryChange,
  onOpenAtlas,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenSaved,
  onOpenPassport,
  canInstallPwa = false,
  onInstallPwa,
}) {
  return (
    <footer className="mt-16 bg-[#24211E] text-[#FFF8ED] border-t border-[#352F29]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 md:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-flex items-center bg-[#FFF8ED] px-3 py-1.5 rounded-xl shadow-xs">
              <img
                src={bvLogo}
                alt="BiryaniVerse"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#CFC5B9] leading-relaxed max-w-md">
              A curated culinary video hub featuring authentic biryani recipes, regional styles,
              dum cooking techniques, street-food trails, and food-history documentaries.
            </p>
            <p className="text-xs text-[#968A7E]">
              Press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-[#181512] border border-[#3A342D] text-[#FFF8ED]">
                /
              </kbd>{' '}
              anywhere to jump to instant search.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A22]">
              Browse Categories
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-[#CFC5B9]">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onCategoryChange(cat);
                    window.scrollTo({ top: 0, behavior: scrollBehavior() });
                  }}
                  className="text-left hover:text-[#E58A22] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs sm:text-sm text-[#CFC5B9]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A22]">
              Culinary Tools
            </h4>
            <div className="flex flex-col gap-2 items-start">
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex items-center gap-2 hover:text-[#E58A22] transition-colors cursor-pointer"
              >
                <Globe2 className="w-3.5 h-3.5 text-[#E58A22]" />
                Biryani Atlas
              </button>
              <button
                type="button"
                onClick={onOpenDuel}
                className="inline-flex items-center gap-2 hover:text-[#E58A22] transition-colors cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-[#E58A22]" />
                Cook this or that
              </button>
              <button
                type="button"
                onClick={onOpenPantryMatcher}
                className="inline-flex items-center gap-2 hover:text-[#E58A22] transition-colors cursor-pointer"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#E58A22]" />
                Pantry Matcher
              </button>
              <button
                type="button"
                onClick={onOpenPassport}
                className="inline-flex items-center gap-2 hover:text-[#E58A22] transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#E58A22]" />
                Biryani Passport
              </button>
              <button
                type="button"
                onClick={onOpenSaved}
                className="inline-flex items-center gap-2 hover:text-[#E58A22] transition-colors cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#E58A22]" />
                Saved Videos
              </button>
            </div>
            {canInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#E58A22] text-white hover:bg-[#CF7816] transition-colors cursor-pointer mt-1"
              >
                <Download className="w-3.5 h-3.5" />
                Install App
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#352F29] flex flex-wrap items-center justify-between gap-3 text-xs text-[#968A7E]">
          <span>BiryaniVerse • Curated Biryani Video Hub</span>
          <span>Designed &amp; Developed by Jahangir A</span>
        </div>
      </div>
    </footer>
  );
}
