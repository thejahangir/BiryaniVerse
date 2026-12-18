import { useEffect, useState, useRef } from 'react';
import { useDialog, useSwipeToClose } from '../hooks/useDialog';
import { createPortal } from 'react-dom';
import { Award, Check, CheckCircle2, Flame, NotebookPen, Share2, X } from 'lucide-react';

const REGIONAL_STAMPS = [
  'Hyderabadi',
  'Lucknowi',
  'Kolkata',
  'Malabar',
  'Donne',
  'Ambur / Dindigul',
  'Mughlai',
];

function getChefRank(count) {
  if (count >= 10) return 'Grand Bawarchi';
  if (count >= 5) return 'Royal Rakabdar';
  if (count >= 2) return 'Deccan Explorer';
  if (count >= 1) return 'Apprentice Khansama';
  return 'Tasting Enthusiast';
}

export default function BiryaniPassportDrawer({
  isOpen,
  onClose,
  cookedVideos,
  journalEntries,
  onSelectVideo,
}) {
  const [copiedPassport, setCopiedPassport] = useState(false);

  const dialogRef = useRef(null);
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
    const text = `My BiryaniVerse Passport — Rank: ${rank} | ${cookedVideos.length} biryanis cooked across ${earnedRegions.size}/7 regional styles!`;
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
        className="fixed inset-0 bg-[#181512]/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Biryani Passport and Cook Journal"
        className={`relative z-10 w-full max-w-md h-full flex flex-col bg-[#FFF8ED] dark:bg-[#181512] border-l border-[#EADFCF] dark:border-[#352F29] shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EADFCF] dark:border-[#352F29]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#24211E] dark:text-[#FFF8ED] leading-tight">
                Biryani Passport
              </h2>
              <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                Rank: <strong className="text-[#E58A22]">{rank}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Biryani Passport"
            className="p-2 rounded-full hover:bg-[#EADFCF]/60 dark:hover:bg-[#24211E] text-[#24211E] dark:text-[#FFF8ED] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Shareable Passport Summary Card */}
          <div className="p-5 rounded-2xl bg-[#24211E] text-[#FFF8ED] border border-[#E58A22]/40 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#E58A22]">
                  Culinary Rank
                </span>
                <h3 className="font-serif text-2xl font-bold">{rank}</h3>
              </div>
              <button
                type="button"
                onClick={handleSharePassport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#E58A22] text-white hover:bg-[#CF7816] transition-colors cursor-pointer"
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
              <div className="p-3 rounded-xl bg-[#181512] border border-[#352F29]">
                <span className="text-[#B5AA9D] block">Dishes Cooked</span>
                <strong className="text-lg font-bold text-[#E58A22]">
                  {cookedVideos.length}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#181512] border border-[#352F29]">
                <span className="text-[#B5AA9D] block">Regions Mastered</span>
                <strong className="text-lg font-bold text-[#8CCF8C]">
                  {earnedRegions.size} / {REGIONAL_STAMPS.length}
                </strong>
              </div>
            </div>

            {/* Regional Stamps */}
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#B5AA9D] block mb-2">
                Regional Stamps
              </span>
              <div className="flex flex-wrap gap-1.5">
                {REGIONAL_STAMPS.map((region) => {
                  const earned = earnedRegions.has(region);
                  return (
                    <span
                      key={region}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        earned
                          ? 'bg-[#477447] text-white border-[#477447]'
                          : 'bg-[#181512] text-[#85796D] border-[#352F29]'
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

          {/* Cook Journal & Personal Notes */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-[#E58A22]" />
              My Kitchen Journal ({journalEntries.length})
            </h3>

            {journalEntries.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-[#EADFCF] dark:border-[#352F29] text-center bg-white/60 dark:bg-[#24211E]/60">
                <p className="text-xs sm:text-sm text-[#6E645A] dark:text-[#B5AA9D]">
                  Open any video and click <strong>&ldquo;Cooked It&rdquo;</strong> or save a kitchen
                  note to earn regional stamps and log your spice tweaks!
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
                  className="w-full text-left p-3.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] hover:border-[#E58A22] transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C]">
                      {entry.video.region}
                    </span>
                    {entry.rating > 0 && (
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <Flame
                            key={lvl}
                            className={`w-3 h-3 ${
                              lvl <= entry.rating
                                ? 'text-[#E58A22] fill-[#E58A22]'
                                : 'text-[#EADFCF] dark:text-[#352F29]'
                            }`}
                          />
                        ))}
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif text-sm font-bold text-[#24211E] dark:text-[#FFF8ED] line-clamp-2">
                    {entry.video.title}
                  </h4>

                  {entry.note && (
                    <p className="text-xs text-[#5C534A] dark:text-[#CFC5B9] bg-[#FFF8ED] dark:bg-[#181512] p-2.5 rounded-xl border border-[#EADFCF]/80 dark:border-[#352F29]">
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
