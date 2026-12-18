import { useEffect, useMemo, useRef, useState } from 'react';
import { useDialog } from '../hooks/useDialog';
import {
  Award,
  Hand,
  ShoppingBasket,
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
import { playTimerChime } from '../utils/chime';
import { formatDuration, getCookPlan, METHOD_LABELS } from '../data/cookPlan';
import { describeHeat, getFlavourProfile } from '../utils/flavourProfile';
import { getRegionTheme, regionPattern, regionVars } from '../data/regionThemes';
import CookPlanner from './cook/CookPlanner';
import DonenessGuide from './cook/DonenessGuide';
import FlavourRadar from './cook/FlavourRadar';
import HandsFreeCookMode from './cook/HandsFreeCookMode';
import LayeringDiagram from './cook/LayeringDiagram';

const SERVING_OPTIONS = [2, 4, 6, 10, 25, 50];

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
  defaultServings,
  shoppingServings,
  onAddToShoppingList,
  onOpenShoppingList,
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
  const cookPlan = useMemo(() => (video ? getCookPlan(video) : null), [video]);
  const flavour = useMemo(() => getFlavourProfile(video), [video]);
  const [cookModeOpen, setCookModeOpen] = useState(false);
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
    setServings(defaultServings || cookAlong.baseServings);
    setCookModeOpen(false);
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
  }, [video, cookAlong, journalEntry, defaultServings]);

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
        className="fixed inset-0 bg-espresso/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Window */}
      <div className="relative z-10 w-full max-w-6xl h-full sm:h-auto sm:max-h-[94vh] lg:h-[94vh] flex flex-col rounded-none sm:rounded-3xl bg-cream dark:bg-espresso sm:border border-sand dark:border-umber shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 bg-white/95 dark:bg-charcoal/95 border-b border-sand dark:border-umber">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-saffron text-white shrink-0">
              {video.category}
            </span>
            <span
              style={regionVars(video.region)}
              title={`${video.region} · ${getRegionTheme(video.region).motif}`}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 bg-(--region)/12 text-(--region) dark:bg-(--region-dark)/20 dark:text-(--region-dark)"
            >
              {video.region}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-leaf dark:text-leaf-light truncate">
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
                      ? 'bg-leaf text-white border-leaf'
                      : 'bg-cream dark:bg-espresso border-sand dark:border-umber text-charcoal dark:text-cream hover:border-leaf'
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
                    ? 'bg-leaf text-white border-leaf'
                    : 'bg-cream dark:bg-espresso border-sand dark:border-umber text-charcoal dark:text-cream hover:border-leaf'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{isCooked ? 'Cooked!' : 'Cooked It'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    isSaved ? 'fill-saffron text-saffron' : 'text-taupe-500'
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
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron transition-colors cursor-pointer"
              >
                {shareToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-leaf" />
                    <span className="text-leaf dark:text-leaf-light">Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-saffron" />
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close theater player"
                className="p-2 rounded-full bg-charcoal text-cream dark:bg-umber hover:bg-saffron transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Regional pattern strip */}
        <div
          aria-hidden="true"
          className="h-2.5 shrink-0 opacity-70 dark:opacity-60"
          style={{
            backgroundImage: regionPattern(video.region),
            backgroundSize: '12px 12px',
            backgroundColor: `${getRegionTheme(video.region).accent}14`,
          }}
        />

        {/* Scrollable Content: one scroll on phones; on desktop each column scrolls on its own */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden lg:overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:h-full items-start w-full">
            {/* Left / Main Video Column */}
            <div className="lg:col-span-7 lg:h-full lg:overflow-y-auto overscroll-contain flex flex-col lg:block min-w-0">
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
              <div className="px-4 sm:px-5 py-3 bg-white dark:bg-charcoal border-b border-sand dark:border-umber flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400 shrink-0 mr-1">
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
                          ? 'bg-saffron text-white border-saffron'
                          : 'bg-cream dark:bg-espresso border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron'
                      }`}
                    >
                      <span className={`tabular-nums font-bold ${active ? 'text-white' : 'text-saffron'}`}>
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
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-charcoal border border-sand dark:border-umber text-charcoal dark:text-cream">
                    <MapPin className="w-3 h-3 text-saffron" />
                    {video.region}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-charcoal border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200">
                    {video.protein}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-charcoal border border-sand dark:border-umber text-taupe-800 dark:text-taupe-200">
                    {video.language}
                  </span>
                  {video.isViral ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-saffron text-white">
                      <Flame className="w-3 h-3" />
                      Viral 1M+
                    </span>
                  ) : video.isTrending ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-saffron/15 text-saffron-ink dark:text-saffron">
                      <TrendingUp className="w-3 h-3" />
                      Trending 500K+
                    </span>
                  ) : null}
                </div>

                <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal dark:text-cream leading-snug">
                  {video.title}
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-taupe-600 dark:text-taupe-300">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChef(video.channel);
                        onClose();
                      }}
                      title={`Filter all videos by ${video.channel}`}
                      className="font-bold text-saffron hover:underline cursor-pointer"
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-saffron hover:underline"
                  >
                    Open on YouTube
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {video.description && (
                  <p className="text-xs sm:text-sm text-taupe-700 dark:text-taupe-200 leading-relaxed pt-2 border-t border-sand/70 dark:border-umber">
                    {video.description}
                  </p>
                )}

                {/* Related Recipes & Videos */}
                {relatedVideos.length > 0 && (
                  <div className="pt-4 border-t border-sand dark:border-umber">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-charcoal dark:text-cream mb-3">
                      Related Biryanis & Techniques
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {relatedVideos.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectVideo(rel)}
                          className="text-left group rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden hover:border-saffron transition-all cursor-pointer"
                        >
                          <div className="relative aspect-video bg-black overflow-hidden">
                            <img
                              src={youtubeThumb(rel, 'mqdefault')}
                              alt={rel.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums bg-espresso/85 text-white">
                              {rel.durationFormatted}
                            </span>
                          </div>
                          <div className="p-2.5">
                            <span className="text-[10px] font-bold text-leaf dark:text-leaf-light">
                              {rel.region}
                            </span>
                            <h4 className="font-serif text-xs font-bold text-charcoal dark:text-cream line-clamp-2 group-hover:text-saffron transition-colors mt-0.5">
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
            <aside className="lg:col-span-5 lg:h-full lg:overflow-y-auto overscroll-contain min-w-0 border-t lg:border-t-0 lg:border-l border-sand dark:border-umber bg-white/70 dark:bg-charcoal/60 p-4 sm:p-5 space-y-5">
              {/* Companion Sub-Tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-cream dark:bg-espresso border border-sand dark:border-umber">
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
                          ? 'bg-saffron text-white shadow-xs'
                          : 'text-taupe-600 dark:text-taupe-300 hover:text-charcoal dark:hover:text-cream'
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
                  {/* Hands-free mode */}
                  <button
                    type="button"
                    onClick={() => setCookModeOpen(true)}
                    className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-charcoal dark:bg-cream text-cream dark:text-charcoal hover:bg-saffron dark:hover:bg-saffron dark:hover:text-white transition-colors text-left cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-xl bg-saffron text-white flex items-center justify-center shrink-0">
                      <Hand className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-sm">Hands-free cook mode</span>
                      <span className="block text-[11px] opacity-80">
                        {cookPlan.steps.length} big-text steps · voice control · read aloud
                      </span>
                    </span>
                  </button>

                  {/* Flavour profile & method */}
                  <div
                    style={regionVars(video.region)}
                    className="relative p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-[0.07] dark:opacity-[0.1] pointer-events-none"
                      style={{ backgroundImage: regionPattern(video.region), backgroundSize: '22px 22px' }}
                    />
                    <div className="relative flex items-center gap-3">
                      <FlavourRadar profile={flavour} size={150} />
                      <div className="min-w-0 space-y-1.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-(--region) dark:text-(--region-dark)">
                          {video.region} · {getRegionTheme(video.region).motif}
                        </span>
                        <p className="font-serif text-base font-bold text-charcoal dark:text-cream leading-snug">
                          {describeHeat(flavour.heat)} heat
                        </p>
                        <p className="text-[11px] text-taupe-600 dark:text-taupe-300 leading-snug">
                          {METHOD_LABELS[cookPlan.method]}
                        </p>
                        <p className="text-[11px] font-semibold text-taupe-700 dark:text-taupe-200">
                          <Clock className="inline w-3 h-3 -mt-0.5 mr-0.5 text-saffron" aria-hidden="true" />
                          {formatDuration(cookPlan.totalMinutes)} start to finish
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Serving Scaler & Checklist */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-sand/70 dark:border-umber">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-leaf dark:text-leaf-light">
                          <Sparkles className="w-3 h-3" />
                          {cookAlong.generatedFor}
                        </span>
                        <h3 className="font-serif text-base font-bold text-charcoal dark:text-cream leading-snug">
                          {cookAlong.recipeName}
                        </h3>
                        <p className="text-[11px] text-taupe-600 dark:text-taupe-300 mt-0.5">
                          {cookAlong.recipeNote} Scaled from {cookAlong.baseServings} servings.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Servings">
                        <Users className="w-3.5 h-3.5 text-saffron mr-0.5" aria-hidden="true" />
                        {SERVING_OPTIONS.map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setServings(count)}
                            aria-pressed={servings === count}
                            className={`min-w-[28px] px-1.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              servings === count
                                ? 'bg-saffron text-white'
                                : 'bg-cream dark:bg-espresso text-taupe-800 dark:text-taupe-200 border border-sand dark:border-umber'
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
                              <p className="px-1.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400">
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
                                  ? 'bg-leaf/10 opacity-65'
                                  : 'hover:bg-cream dark:hover:bg-espresso'
                              }`}
                            >
                              <span
                                className={`mt-0.5 w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                                  checked
                                    ? 'bg-leaf border-leaf text-white'
                                    : 'border-[#CBBBA6] dark:border-[#4A423A]'
                                }`}
                              >
                                {checked && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span
                                className={
                                  checked
                                    ? 'line-through text-taupe-500'
                                    : 'text-charcoal dark:text-cream'
                                }
                              >
                                <strong className="tabular-nums text-saffron-ink dark:text-saffron">
                                  {qty} {displayUnit(qty, ing.unit)}
                                </strong>{' '}
                                {ing.name}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-sand/70 dark:border-umber">
                      <button
                        type="button"
                        onClick={() => onAddToShoppingList(video, servings, cookAlong)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                          shoppingServings === servings
                            ? 'bg-leaf text-white'
                            : 'bg-saffron text-white hover:bg-saffron-hover'
                        }`}
                      >
                        {shoppingServings === servings ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ShoppingBasket className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {shoppingServings === servings
                          ? `On your list for ${servings}`
                          : shoppingServings
                            ? `Update list to ${servings} servings`
                            : 'Add to shopping list'}
                      </button>
                      {shoppingServings ? (
                        <button
                          type="button"
                          onClick={onOpenShoppingList}
                          className="text-xs font-bold text-saffron hover:underline cursor-pointer"
                        >
                          Open list
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <CookPlanner key={video.id} plan={cookPlan} />

                  {/* Layering & doneness */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-4">
                    <LayeringDiagram key={video.id} layers={cookPlan.layers} title="How the pot is layered" />
                    <details className="group">
                      <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-bold text-charcoal dark:text-cream">
                        Doneness guides
                        <span className="text-xs font-semibold text-saffron group-open:hidden">Show</span>
                        <span className="text-xs font-semibold text-saffron hidden group-open:inline">Hide</span>
                      </summary>
                      <div className="mt-3 space-y-2.5">
                        {cookPlan.steps
                          .filter((st) => st.doneness)
                          .map((st) => (
                            <DonenessGuide key={st.id} spec={st.doneness} />
                          ))}
                      </div>
                    </details>
                  </div>

                  {/* Live Dum Timers */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-bold text-charcoal dark:text-cream flex items-center gap-1.5">
                        <Timer className="w-4 h-4 text-saffron" />
                        Live Dum Timers
                      </h3>
                      <span className="text-[10px] font-semibold text-taupe-600 dark:text-taupe-300">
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
                                ? 'bg-leaf/15 border-leaf'
                                : isRunning
                                  ? 'bg-saffron/10 border-saffron'
                                  : 'bg-cream dark:bg-espresso border-sand dark:border-umber'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-charcoal dark:text-cream block">
                                {t.label}
                              </span>
                              <span className="text-[11px] text-taupe-600 dark:text-taupe-300 block truncate">
                                {isFinished ? 'Stage complete!' : t.tip}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-sm font-bold tabular-nums text-charcoal dark:text-cream mr-1">
                                {formatTimerClock(rem)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRunningTimerId(isRunning ? null : isFinished ? null : t.id)
                                }
                                aria-label={isRunning ? 'Pause timer' : 'Start timer'}
                                className="p-1.5 rounded-lg bg-saffron text-white hover:bg-saffron-hover cursor-pointer"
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
                                className="p-1.5 rounded-lg bg-white dark:bg-charcoal border border-sand dark:border-umber text-taupe-600 hover:text-charcoal dark:hover:text-cream cursor-pointer"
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
                <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-3">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-leaf dark:text-leaf-light">
                      <Sparkles className="w-3 h-3" />
                      Complete the Dastarkhwan
                    </span>
                    <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream mt-0.5">
                      Traditional {video.region} Pairings
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {pairings.map((side) => (
                      <div
                        key={side.name}
                        className="p-3.5 rounded-xl bg-cream dark:bg-espresso border border-sand dark:border-umber flex items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-serif text-sm font-bold text-charcoal dark:text-cream">
                            {side.name}
                          </h4>
                          <p className="text-xs text-taupe-600 dark:text-taupe-300 mt-0.5">
                            {side.note}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onSearchPairing(side.query);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-saffron hover:bg-saffron-hover text-white shrink-0 cursor-pointer transition-colors"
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
                <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-4">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream">
                      Personal Kitchen Journal
                    </h3>
                    <p className="text-xs text-taupe-600 dark:text-taupe-300">
                      Log spice level &amp; adjustments for your Biryani Passport
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-1.5">
                      Spice &amp; Flavor Rating
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setRatingDraft(lvl)}
                          aria-label={`Rate ${lvl} out of 5`}
                          className="p-1.5 rounded-lg bg-cream dark:bg-espresso border border-sand dark:border-umber cursor-pointer"
                        >
                          <Flame
                            className={`w-4 h-4 ${
                              lvl <= ratingDraft
                                ? 'text-saffron fill-saffron'
                                : 'text-[#DCD0BE] dark:text-umber-light'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-1.5">
                      Kitchen Notes
                    </label>
                    <textarea
                      rows={4}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="e.g. Added 1.5 tsp shahi jeera, steamed 30 mins on cast-iron tawa..."
                      className="w-full p-3 rounded-xl text-xs sm:text-sm bg-cream dark:bg-espresso border border-sand dark:border-umber text-charcoal dark:text-cream placeholder:text-taupe-450 focus:outline-none focus:ring-2 focus:ring-saffron/40"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCooked(video.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                        isCooked
                          ? 'bg-leaf text-white border-leaf'
                          : 'border-sand dark:border-umber text-charcoal dark:text-cream'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {isCooked ? 'Cooked Stamp Earned' : 'Mark Cooked It'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveJournal}
                      className="px-4 py-2 rounded-full text-xs font-bold bg-saffron hover:bg-saffron-hover text-white cursor-pointer"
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
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-charcoal text-cream text-xs font-bold shadow-lg border border-saffron/60 flex items-center gap-2">
          <Check className="w-4 h-4 text-saffron" />
          Recipe link copied to clipboard!
        </div>
      )}
      <HandsFreeCookMode open={cookModeOpen} onClose={() => setCookModeOpen(false)} plan={cookPlan} />
    </div>
  );
}
