import { useEffect, useMemo, useRef, useState } from 'react';
import { useDialog } from '../hooks/useDialog';
import {
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  NotebookPen,
  Pause,
  Sunrise,
  Play,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Timer,
  TrendingUp,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  extractChaptersFromVideo,
  getCookAlongForVideo,
  REGIONAL_PAIRINGS,
} from '../data/culinaryCompanion';
import { formatScaledQuantity } from '../utils/formatQuantity';
import NextDayDumPanel from './NextDayDumPanel';
import { youtubeThumb } from '../utils/thumbnails';

const SERVING_OPTIONS = [2, 4, 6, 10];

function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.45);
    });
  } catch {
    // Ignore Web Audio blocks
  }
}

function isSingularAmount(qty) {
  return qty === '1' || /^[⅛¼½¾]$/.test(qty);
}

function displayUnit(qty, unit) {
  const singular = isSingularAmount(qty);
  if (unit === 'pc' || unit === 'pcs') return singular ? 'pc' : 'pcs';
  if (unit === 'cup' || unit === 'cups') return singular ? 'cup' : 'cups';
  return unit;
}

function formatTimerClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TheaterModal({
  video,
  relatedVideos,
  isSaved,
  isCooked,
  journalEntry,
  onToggleSave,
  onToggleCooked,
  onSaveJournal,
  onSelectChef,
  onSearchPairing,
  onSelectVideo,
  onClose,
}) {
  const [shareToast, setShareToast] = useState(false);
  const [startSeconds, setStartSeconds] = useState(0);
  const [activeCompanionTab, setActiveCompanionTab] = useState('cook');

  // Cook-Along Scaler & Checklist
  const [servings, setServings] = useState(4);
  const [checkedIngredients, setCheckedIngredients] = useState({});

  // Live Dum Timer State
  const [timerRemaining, setTimerRemaining] = useState({});
  const [runningTimerId, setRunningTimerId] = useState(null);

  // Kitchen Screen Wake Lock
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const wakeLockRef = useRef(null);

  // Local Journal Draft
  const [noteDraft, setNoteDraft] = useState('');
  const [ratingDraft, setRatingDraft] = useState(0);
  const [journalSavedToast, setJournalSavedToast] = useState(false);

  const cookAlong = useMemo(() => getCookAlongForVideo(video), [video]);
  const chapters = useMemo(() => extractChaptersFromVideo(video), [video]);
  const pairings = useMemo(
    () => REGIONAL_PAIRINGS[video?.region] || REGIONAL_PAIRINGS.Other,
    [video]
  );

  // Initialize state when switching videos
  const dialogRef = useRef(null);
  useDialog({ isOpen: Boolean(video), onClose: onClose, containerRef: dialogRef });

  useEffect(() => {
    if (!video) return;
    setStartSeconds(0);
    setServings(cookAlong.baseServings);
    setCheckedIngredients({});
    setRunningTimerId(null);
    const initialTimers = {};
    cookAlong.timers.forEach((t) => {
      initialTimers[t.id] = t.seconds;
    });
    setTimerRemaining(initialTimers);
    setNoteDraft(journalEntry?.note || '');
    setRatingDraft(journalEntry?.rating || 0);
    setJournalSavedToast(false);
  }, [video, cookAlong, journalEntry]);

  // Screen Wake Lock availability check & cleanup
  useEffect(() => {
    setWakeLockSupported(typeof navigator !== 'undefined' && 'wakeLock' in navigator);
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, []);

  // Release wake lock when modal closes
  useEffect(() => {
    if (!video && wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }
  }, [video]);

  // Countdown tick for active dum timer
  useEffect(() => {
    if (!runningTimerId) return;
    const interval = setInterval(() => {
      setTimerRemaining((prev) => {
        const current = prev[runningTimerId] ?? 0;
        if (current <= 1) {
          setRunningTimerId(null);
          playTimerChime();
          return { ...prev, [runningTimerId]: 0 };
        }
        return { ...prev, [runningTimerId]: current - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [runningTimerId]);

  useEffect(() => {
    if (!video) return;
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
  }, [video, onClose]);

  if (!video) return null;

  const toggleWakeLock = async () => {
    if (!wakeLockSupported) return;
    try {
      if (wakeLockActive && wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
      } else {
        const lock = await navigator.wakeLock.request('screen');
        wakeLockRef.current = lock;
        setWakeLockActive(true);
        lock.addEventListener('release', () => setWakeLockActive(false));
      }
    } catch {
      setWakeLockActive(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('v', video.id);

    try {
      if (navigator.share) {
        await navigator.share({
          title: video.title,
          text: `${video.title} by ${video.channel} on BiryaniVerse`,
          url: shareUrl.toString(),
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl.toString());
      }
    } catch {
      // Fallback gracefully
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2400);
  };

  const handleSaveJournal = () => {
    onSaveJournal(video.id, { note: noteDraft.trim(), rating: ratingDraft });
    setJournalSavedToast(true);
    setTimeout(() => setJournalSavedToast(false), 2000);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 overflow-hidden"
    >
      {/* Theater Backdrop */}
      <div
        className="fixed inset-0 bg-[#181512]/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Window */}
      <div className="relative z-10 w-full max-w-6xl h-full sm:h-auto sm:max-h-[94vh] flex flex-col rounded-none sm:rounded-3xl bg-[#FFF8ED] dark:bg-[#181512] sm:border border-[#EADFCF] dark:border-[#352F29] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 bg-white/95 dark:bg-[#24211E]/95 border-b border-[#EADFCF] dark:border-[#352F29]">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E58A22] text-white shrink-0">
              {video.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#477447]/15 text-[#477447] dark:bg-[#477447]/25 dark:text-[#8CCF8C] shrink-0">
              {video.region}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#477447] dark:text-[#8CCF8C] truncate">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Watched
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Screen Wake Lock Toggle */}
              {wakeLockSupported && (
                <button
                  type="button"
                  onClick={toggleWakeLock}
                  title="Prevent screen from sleeping while cooking"
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    wakeLockActive
                      ? 'bg-[#477447] text-white border-[#477447]'
                      : 'bg-[#FFF8ED] dark:bg-[#181512] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#477447]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">
                    {wakeLockActive ? 'Screen Awake' : 'Keep Awake'}
                  </span>
                </button>
              )}

              {/* Cooked It Toggle */}
              <button
                type="button"
                onClick={() => onToggleCooked(video.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  isCooked
                    ? 'bg-[#477447] text-white border-[#477447]'
                    : 'bg-[#FFF8ED] dark:bg-[#181512] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#477447]'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{isCooked ? 'Cooked!' : 'Cooked It'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    isSaved ? 'fill-[#E58A22] text-[#E58A22]' : 'text-[#85796D]'
                  }`}
                />
                <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share recipe"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] transition-colors cursor-pointer"
              >
                {shareToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#477447]" />
                    <span className="text-[#477447] dark:text-[#8CCF8C]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[#E58A22]" />
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close theater player"
                className="p-2 rounded-full bg-[#24211E] text-[#FFF8ED] dark:bg-[#352F29] hover:bg-[#E58A22] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start w-full">
            {/* Left / Main Video Column */}
            <div className="lg:col-span-7 flex flex-col min-w-0">
              {/* Theater Player */}
              <div className="relative w-full aspect-video bg-black overflow-hidden">
                <iframe
                  key={`${video.id}-${startSeconds}`}
                  className="absolute inset-0 w-full h-full border-0"
                  src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0${
                    startSeconds > 0 ? `&start=${startSeconds}` : ''
                  }`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Chapter / Stage Timestamp Jump Chips */}
              <div className="px-4 sm:px-5 py-3 bg-white dark:bg-[#24211E] border-b border-[#EADFCF] dark:border-[#352F29] flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#85796D] dark:text-[#A3988C] shrink-0 mr-1">
                  Jump to Stage:
                </span>
                {chapters.map((ch) => {
                  const active = startSeconds === ch.seconds && ch.seconds > 0;
                  return (
                    <button
                      key={`${ch.timeLabel}-${ch.label}`}
                      type="button"
                      onClick={() => setStartSeconds(ch.seconds)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E58A22] text-white border-[#E58A22]'
                          : 'bg-[#FFF8ED] dark:bg-[#181512] border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]'
                      }`}
                    >
                      <span className={`tabular-nums font-bold ${active ? 'text-white' : 'text-[#E58A22]'}`}>
                        {active ? '' : ch.timeLabel}
                      </span>
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              {/* Video Title, Clickable Chef & Description */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED]">
                    <MapPin className="w-3 h-3 text-[#E58A22]" />
                    {video.region}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]">
                    {video.protein}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#4E463E] dark:text-[#CFC5B9]">
                    {video.language}
                  </span>
                  {video.isViral ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E58A22] text-white">
                      <Flame className="w-3 h-3" />
                      Viral 1M+
                    </span>
                  ) : video.isTrending ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22]">
                      <TrendingUp className="w-3 h-3" />
                      Trending 500K+
                    </span>
                  ) : null}
                </div>

                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug">
                  {video.title}
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#6E645A] dark:text-[#B5AA9D]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChef(video.channel);
                        onClose();
                      }}
                      title={`Filter all videos by ${video.channel}`}
                      className="font-bold text-[#E58A22] hover:underline cursor-pointer"
                    >
                      {video.channel}
                    </button>
                    <span>
                      • {video.viewsFormatted} • {video.publishedText}
                    </span>
                  </div>
                  <a
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E58A22] hover:underline"
                  >
                    Open on YouTube
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {video.description && (
                  <p className="text-xs sm:text-sm text-[#5C534A] dark:text-[#CFC5B9] leading-relaxed pt-2 border-t border-[#EADFCF]/70 dark:border-[#352F29]">
                    {video.description}
                  </p>
                )}

                {/* Related Recipes & Videos */}
                {relatedVideos.length > 0 && (
                  <div className="pt-4 border-t border-[#EADFCF] dark:border-[#352F29]">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] mb-3">
                      Related Biryanis & Techniques
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {relatedVideos.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectVideo(rel)}
                          className="text-left group rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] overflow-hidden hover:border-[#E58A22] transition-all cursor-pointer"
                        >
                          <div className="relative aspect-video bg-black overflow-hidden">
                            <img
                              src={youtubeThumb(rel, 'mqdefault')}
                              alt={rel.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums bg-[#181512]/85 text-white">
                              {rel.durationFormatted}
                            </span>
                          </div>
                          <div className="p-2.5">
                            <span className="text-[10px] font-bold text-[#477447] dark:text-[#8CCF8C]">
                              {rel.region}
                            </span>
                            <h4 className="font-serif text-xs font-bold text-[#24211E] dark:text-[#FFF8ED] line-clamp-2 group-hover:text-[#E58A22] transition-colors mt-0.5">
                              {rel.title}
                            </h4>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Interactive Cook-Along Companion */}
            <aside className="lg:col-span-5 min-w-0 border-t lg:border-t-0 lg:border-l border-[#EADFCF] dark:border-[#352F29] bg-white/70 dark:bg-[#24211E]/60 p-4 sm:p-5 space-y-5">
              {/* Companion Sub-Tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29]">
                {[
                  { id: 'cook', label: 'Cook', icon: ChefHat },
                  { id: 'sides', label: 'Sides', icon: Utensils },
                  { id: 'nextday', label: 'Next day', icon: Sunrise },
                  { id: 'journal', label: 'Journal', icon: NotebookPen },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeCompanionTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCompanionTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[10px] sm:text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E58A22] text-white shadow-xs'
                          : 'text-[#6E645A] dark:text-[#B5AA9D] hover:text-[#24211E] dark:hover:text-[#FFF8ED]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeCompanionTab === 'cook' && (
                <div className="space-y-5">
                  {/* Serving Scaler & Checklist */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EADFCF]/70 dark:border-[#352F29]">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#477447] dark:text-[#8CCF8C]">
                          <Sparkles className="w-3 h-3" />
                          {cookAlong.generatedFor}
                        </span>
                        <h3 className="font-serif text-base font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug">
                          {cookAlong.recipeName}
                        </h3>
                        <p className="text-[11px] text-[#6E645A] dark:text-[#B5AA9D] mt-0.5">
                          {cookAlong.recipeNote} Scaled from {cookAlong.baseServings} servings.
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#E58A22] mr-0.5" />
                        {SERVING_OPTIONS.map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setServings(count)}
                            className={`min-w-[28px] px-1.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              servings === count
                                ? 'bg-[#E58A22] text-white'
                                : 'bg-[#FFF8ED] dark:bg-[#181512] text-[#4E463E] dark:text-[#CFC5B9] border border-[#EADFCF] dark:border-[#352F29]'
                            }`}
                          >
                            {count}
                          </button>
                        ))}
                      </div>
                    </div>

                    <ul className="space-y-1 max-h-80 overflow-y-auto pr-1">
                      {cookAlong.ingredients.map((ing, idx) => {
                        const checked = Boolean(checkedIngredients[idx]);
                        const qty = formatScaledQuantity(
                          ing.amount,
                          cookAlong.baseServings,
                          servings,
                          ing.unit
                        );
                        const showGroup =
                          ing.group && cookAlong.ingredients[idx - 1]?.group !== ing.group;
                        return (
                          <li key={`${ing.group}-${ing.name}`}>
                            {showGroup && (
                              <p className="px-1.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#85796D] dark:text-[#A3988C]">
                                {ing.group}
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              className={`w-full flex items-start gap-2 text-left p-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-[#477447]/10 opacity-65'
                                  : 'hover:bg-[#FFF8ED] dark:hover:bg-[#181512]'
                              }`}
                            >
                              <span
                                className={`mt-0.5 w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                                  checked
                                    ? 'bg-[#477447] border-[#477447] text-white'
                                    : 'border-[#CBBBA6] dark:border-[#4A423A]'
                                }`}
                              >
                                {checked && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span
                                className={
                                  checked
                                    ? 'line-through text-[#85796D]'
                                    : 'text-[#24211E] dark:text-[#FFF8ED]'
                                }
                              >
                                <strong className="tabular-nums text-[#C97110] dark:text-[#E58A22]">
                                  {qty} {displayUnit(qty, ing.unit)}
                                </strong>{' '}
                                {ing.name}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Live Dum Timers */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-bold text-[#24211E] dark:text-[#FFF8ED] flex items-center gap-1.5">
                        <Timer className="w-4 h-4 text-[#E58A22]" />
                        Live Dum Timers
                      </h3>
                      <span className="text-[10px] font-semibold text-[#6E645A] dark:text-[#B5AA9D]">
                        Chimes when done
                      </span>
                    </div>

                    <div className="space-y-2">
                      {cookAlong.timers.map((t) => {
                        const rem = timerRemaining[t.id] ?? t.seconds;
                        const isRunning = runningTimerId === t.id;
                        const isFinished = rem === 0;
                        return (
                          <div
                            key={t.id}
                            className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                              isFinished
                                ? 'bg-[#477447]/15 border-[#477447]'
                                : isRunning
                                  ? 'bg-[#E58A22]/10 border-[#E58A22]'
                                  : 'bg-[#FFF8ED] dark:bg-[#181512] border-[#EADFCF] dark:border-[#352F29]'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#24211E] dark:text-[#FFF8ED] block">
                                {t.label}
                              </span>
                              <span className="text-[11px] text-[#6E645A] dark:text-[#B5AA9D] block truncate">
                                {isFinished ? 'Stage complete!' : t.tip}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-sm font-bold tabular-nums text-[#24211E] dark:text-[#FFF8ED] mr-1">
                                {formatTimerClock(rem)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRunningTimerId(isRunning ? null : isFinished ? null : t.id)
                                }
                                aria-label={isRunning ? 'Pause timer' : 'Start timer'}
                                className="p-1.5 rounded-lg bg-[#E58A22] text-white hover:bg-[#CF7816] cursor-pointer"
                              >
                                {isRunning ? (
                                  <Pause className="w-3.5 h-3.5" />
                                ) : (
                                  <Play className="w-3.5 h-3.5 fill-white" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isRunning) setRunningTimerId(null);
                                  setTimerRemaining((prev) => ({ ...prev, [t.id]: t.seconds }));
                                }}
                                aria-label="Reset timer"
                                className="p-1.5 rounded-lg bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#6E645A] hover:text-[#24211E] dark:hover:text-[#FFF8ED] cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeCompanionTab === 'sides' && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-3">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#477447] dark:text-[#8CCF8C]">
                      <Sparkles className="w-3 h-3" />
                      Complete the Dastarkhwan
                    </span>
                    <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] mt-0.5">
                      Traditional {video.region} Pairings
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {pairings.map((side) => (
                      <div
                        key={side.name}
                        className="p-3.5 rounded-xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] flex items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-serif text-sm font-bold text-[#24211E] dark:text-[#FFF8ED]">
                            {side.name}
                          </h4>
                          <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-0.5">
                            {side.note}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onSearchPairing(side.query);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white shrink-0 cursor-pointer transition-colors"
                        >
                          Watch Recipe
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeCompanionTab === 'nextday' && (
                <NextDayDumPanel recipeName={cookAlong.recipeName} />
              )}

              {activeCompanionTab === 'journal' && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-4">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED]">
                      Personal Kitchen Journal
                    </h3>
                    <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                      Log spice level &amp; adjustments for your Biryani Passport
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-1.5">
                      Spice &amp; Flavor Rating
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setRatingDraft(lvl)}
                          aria-label={`Rate ${lvl} out of 5`}
                          className="p-1.5 rounded-lg bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] cursor-pointer"
                        >
                          <Flame
                            className={`w-4 h-4 ${
                              lvl <= ratingDraft
                                ? 'text-[#E58A22] fill-[#E58A22]'
                                : 'text-[#DCD0BE] dark:text-[#3A342D]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E645A] dark:text-[#B5AA9D] mb-1.5">
                      Kitchen Notes
                    </label>
                    <textarea
                      rows={4}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="e.g. Added 1.5 tsp shahi jeera, steamed 30 mins on cast-iron tawa..."
                      className="w-full p-3 rounded-xl text-xs sm:text-sm bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] placeholder:text-[#968A7E] focus:outline-none focus:ring-2 focus:ring-[#E58A22]/40"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCooked(video.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                        isCooked
                          ? 'bg-[#477447] text-white border-[#477447]'
                          : 'border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {isCooked ? 'Cooked Stamp Earned' : 'Mark Cooked It'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveJournal}
                      className="px-4 py-2 rounded-full text-xs font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white cursor-pointer"
                    >
                      {journalSavedToast ? 'Saved!' : 'Save Notes'}
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>

      {/* Share Confirmation Toast */}
      {shareToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#24211E] text-[#FFF8ED] text-xs font-bold shadow-lg border border-[#E58A22]/60 flex items-center gap-2">
          <Check className="w-4 h-4 text-[#E58A22]" />
          Recipe link copied to clipboard!
        </div>
      )}
    </div>
  );
}
