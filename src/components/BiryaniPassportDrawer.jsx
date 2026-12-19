import { useEffect, useState, useRef } from 'react';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { Award, Check, CheckCircle2, Flame, NotebookPen, Share2, X } from 'lucide-react';
import { getRegionTheme } from '../data/regionThemes';
import BiryaniDnaCard from './BiryaniDnaCard';
import PassportMap from './PassportMap';

const REGIONAL_STAMPS = [
  'Hyderabadi',
  'Lucknowi',
  'Kolkata',
  'Malabar',
  'Donne',
  'Ambur / Dindigul',
  'Mughlai',
];

export function getChefRank(count) {
  if (count >= 10) return 'Biryani Master';
  if (count >= 5) return 'Expert Cook';
  if (count >= 2) return 'Home Cook';
  if (count >= 1) return 'Beginner Cook';
  return 'Just Started';
}

export default function BiryaniPassportDrawer({
  isOpen,
  onClose,
  cookedVideos,
  journalEntries,
  watchedVideos = [],
  onSelectVideo,
  onExploreRegion,
  focusSection,
}) {
  const [copiedPassport, setCopiedPassport] = useState(false);

  const dialogRef = useRef(null);
  const notesRef = useRef(null);

  // Opened from 'My notes' in the profile: jump straight to the notes.
  useEffect(() => {
    if (!isOpen || focusSection !== 'notes') return undefined;
    const t = setTimeout(() => notesRef.current?.scrollIntoView({ block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [isOpen, focusSection]);
  useDialog({ isOpen, onClose, containerRef: dialogRef });
  useSwipeToClose({ isOpen, onClose, panelRef: dialogRef, direction: 'right' });

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  const earnedRegions = new Set(cookedVideos.map((v) => v.region));
  const rank = getChefRank(cookedVideos.length);

  const handleSharePassport = async () => {
    const text = `I have cooked ${cookedVideos.length} biryanis in ${earnedRegions.size} of 7 styles on BiryaniVerse. My level: ${rank}! https://biryaniverse.shop`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedPassport(true);
    setTimeout(() => setCopiedPassport(false), 2200);
  };

  return createPortal(
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className="fixed inset-0 bg-espresso/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="My cooking"
        className={`relative z-10 w-full max-w-md h-full flex flex-col bg-cream dark:bg-espresso border-l border-sand dark:border-umber shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand dark:border-umber">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-leaf/15 text-leaf dark:text-leaf-light flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal dark:text-cream leading-tight">
                My cooking
              </h2>
              <p className="text-xs text-taupe-600 dark:text-taupe-300">
                Level: <strong className="text-saffron">{rank}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-sand/60 dark:hover:bg-charcoal text-charcoal dark:text-cream cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Shareable Passport Summary Card */}
          <div className="p-5 rounded-2xl bg-charcoal text-cream border border-saffron/40 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-saffron">
                  Your level
                </span>
                <h3 className="font-serif text-2xl font-bold">{rank}</h3>
              </div>
              <button
                type="button"
                onClick={handleSharePassport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-saffron text-white hover:bg-saffron-hover transition-colors cursor-pointer"
              >
                {copiedPassport ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-espresso border border-umber">
                <span className="text-taupe-300 block">Biryanis cooked</span>
                <strong className="text-lg font-bold text-saffron">
                  {cookedVideos.length}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-espresso border border-umber">
                <span className="text-taupe-300 block">Styles tried</span>
                <strong className="text-lg font-bold text-leaf-light">
                  {earnedRegions.size} / {REGIONAL_STAMPS.length}
                </strong>
              </div>
            </div>

            {/* Regional Stamps */}
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-taupe-300 block mb-2">
                Styles you have cooked
              </span>
              <div className="flex flex-wrap gap-1.5">
                {REGIONAL_STAMPS.map((region) => {
                  const earned = earnedRegions.has(region);
                  return (
                    <span
                      key={region}
                      style={earned ? { background: getRegionTheme(region).accent, borderColor: getRegionTheme(region).accentDark } : undefined}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        earned ? 'text-white' : 'bg-espresso text-taupe-300 border-umber'
                      }`}
                    >
                      {earned && <CheckCircle2 className="w-3 h-3" />}
                      {region}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <PassportMap
            cookedVideos={cookedVideos}
            onExplore={(pin) => {
              onExploreRegion(pin);
              onClose();
            }}
          />

          <BiryaniDnaCard cookedVideos={cookedVideos} watchedVideos={watchedVideos} rank={rank} />

          {/* Cook Journal & Personal Notes */}
          <div ref={notesRef} className="space-y-3 scroll-mt-4">
            <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-saffron" />
              My notes ({journalEntries.length})
            </h3>

            {journalEntries.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-sand dark:border-umber text-center bg-white/60 dark:bg-charcoal/60">
                <p className="text-xs sm:text-sm text-taupe-600 dark:text-taupe-300">
                  After you cook a biryani, open its video and tap <strong>&ldquo;Cooked it&rdquo;</strong>.
                  It will show up here with your notes.
                </p>
              </div>
            ) : (
              journalEntries.map((entry) => (
                <button
                  key={entry.video.id}
                  type="button"
                  onClick={() => {
                    onSelectVideo(entry.video);
                    onClose();
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber hover:border-saffron transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-leaf/15 text-leaf dark:text-leaf-light">
                      {entry.video.region}
                    </span>
                    {entry.rating > 0 && (
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <Flame
                            key={lvl}
                            className={`w-3 h-3 ${
                              lvl <= entry.rating
                                ? 'text-saffron fill-saffron'
                                : 'text-sand dark:text-umber'
                            }`}
                          />
                        ))}
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif text-sm font-bold text-charcoal dark:text-cream line-clamp-2">
                    {entry.video.title}
                  </h4>

                  {entry.note && (
                    <p className="text-xs text-taupe-700 dark:text-taupe-200 bg-cream dark:bg-espresso p-2.5 rounded-xl border border-sand/80 dark:border-umber">
                      &ldquo;{entry.note}&rdquo;
                    </p>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
