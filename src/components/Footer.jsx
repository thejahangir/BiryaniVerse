import { Download } from 'lucide-react';
import bvLogo from '../assets/img/bv-logo.png';
import { CATEGORIES } from '../utils/videoEnrichment';

export default function Footer({
  totalVideos,
  sourceMode,
  onCategoryChange,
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
              A key-free culinary video encyclopedia aggregating authentic biryani recipes, regional
              styles, dum techniques, street-food trails, and food-history documentaries.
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
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left hover:text-[#E58A22] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs text-[#B5AA9D]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A22]">
              Aggregation Engine
            </h4>
            <p className="leading-relaxed">
              Status:{' '}
              <strong className="text-[#FFF8ED]">
                {sourceMode === 'live-aggregated'
                  ? 'Live Piped / Invidious Stream'
                  : 'Curated Archive + Session Cache'}
              </strong>
            </p>
            <p>
              Press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-[#181512] border border-[#3A342D] text-[#FFF8ED]">
                /
              </kbd>{' '}
              anywhere to jump to instant search.
            </p>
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
          <span>BiryaniVerse • Key-Free Culinary Video Hub</span>
          <span>{totalVideos} videos indexed in current session</span>
        </div>
      </div>
    </footer>
  );
}
