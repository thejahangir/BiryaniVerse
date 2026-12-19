import SteadyClock from './SteadyClock';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useScrollLock } from '../hooks/useScrollLock';
import Presence, { Reveal, useMotionState } from './Presence';
import { useDialog } from '../hooks/useDialog';
import {
  Award,
  Bookmark,
  Check,
  ExternalLink,
  Flame,
  Hand,
  Pause,
  Share2,
  Smartphone,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  extractChaptersFromVideo,
  getCookAlongForVideo,
  REGIONAL_PAIRINGS,
} from '../data/culinaryCompanion';
import { formatDuration, getCookPlan, METHOD_SHORT } from '../data/cookPlan';
import { categoryLabel } from '../utils/videoEnrichment';
import { describeHeat, getFlavourProfile } from '../utils/flavourProfile';
import { getRegionTheme, regionPattern, regionVars } from '../data/regionThemes';
import { youtubeThumb } from '../utils/thumbnails';
import { playTimerChime } from '../utils/chime';
import CookPlanner from './cook/CookPlanner';
import FlavourRadar from './cook/FlavourRadar';
import HandsFreeCookMode from './cook/HandsFreeCookMode';
import NextDayDumPanel from './NextDayDumPanel';
import IngredientsPanel from './theater/IngredientsPanel';
import JournalPanel from './theater/JournalPanel';
import SidesPanel from './theater/SidesPanel';
import StepsPanel, { formatClock } from './theater/StepsPanel';

const TABS = [
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'steps', label: 'Steps' },
  { id: 'plan', label: 'Timing' },
  { id: 'sides', label: 'Sides' },
  { id: 'nextday', label: 'Leftovers' },
  { id: 'journal', label: 'Notes' },
];

function TopButton({ onClick, label, active, activeClass, children, showLabel, ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full text-sm font-bold border transition-colors cursor-pointer ${
        active
          ? activeClass
          : 'bg-white dark:bg-charcoal border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron'
      }`}
      {...rest}
    >
      {children}
      {showLabel && <span className="hidden md:inline">{showLabel}</span>}
    </button>
  );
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
  const [tab, setTab] = useState('ingredients');
  const [descOpen, setDescOpen] = useState(false);

  const [servings, setServings] = useState(4);
  const [checkedIngredients, setCheckedIngredients] = useState({});

  // Step timers (keyed by cook-plan step id) and finished steps
  const [timerRemaining, setTimerRemaining] = useState({});
  const [runningTimerId, setRunningTimerId] = useState(null);
  const [doneSteps, setDoneSteps] = useState([]);
  const [cookModeOpen, setCookModeOpen] = useState(false);

  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const wakeLockRef = useRef(null);

  const [noteDraft, setNoteDraft] = useState('');
  const [ratingDraft, setRatingDraft] = useState(0);
  const [journalSavedToast, setJournalSavedToast] = useState(false);

  const cookAlong = useMemo(() => getCookAlongForVideo(video), [video]);
  const cookPlan = useMemo(() => (video ? getCookPlan(video) : null), [video]);
  const flavour = useMemo(() => getFlavourProfile(video), [video]);
  const chapters = useMemo(() => extractChaptersFromVideo(video), [video]);
  const pairings = useMemo(
    () => REGIONAL_PAIRINGS[video?.region] || REGIONAL_PAIRINGS.Other,
    [video]
  );

  const dialogRef = useRef(null);
  const videoBoxRef = useRef(null);
  const panelBodyRef = useRef(null);
  const tabListRef = useRef(null);
  const scrollerRef = useRef(null);
  const [videoHeight, setVideoHeight] = useState(0);
  const motion = useMotionState();
  useScrollLock(Boolean(video));
  useDialog({ isOpen: Boolean(video), onClose: onClose, containerRef: dialogRef });

  // Fresh state for each video (not when the journal is saved)
  useEffect(() => {
    if (!video) return;
    setStartSeconds(0);
    setTab('ingredients');
    setDescOpen(false);
    setServings(defaultServings || cookAlong.baseServings);
    setCookModeOpen(false);
    setCheckedIngredients({});
    setRunningTimerId(null);
    setTimerRemaining({});
    setDoneSteps([]);
  }, [video, cookAlong, defaultServings]);

  useEffect(() => {
    if (!video) return;
    setNoteDraft(journalEntry?.note || '');
    setRatingDraft(journalEntry?.rating || 0);
  }, [video, journalEntry]);

  // On phones the video sticks to the top; the tab bar sticks just below it
  useEffect(() => {
    const el = videoBoxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setVideoHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [video]);

  useEffect(() => {
    setWakeLockSupported(typeof navigator !== 'undefined' && 'wakeLock' in navigator);
    return () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!video && wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }
  }, [video]);

  // Countdown for the running step timer
  useEffect(() => {
    if (!runningTimerId || !cookPlan) return undefined;
    const step = cookPlan.steps.find((s) => s.id === runningTimerId);
    const interval = setInterval(() => {
      setTimerRemaining((prev) => {
        const current = prev[runningTimerId] ?? step?.timerSeconds ?? 0;
        if (current <= 1) {
          setRunningTimerId(null);
          playTimerChime();
          return { ...prev, [runningTimerId]: 0 };
        }
        return { ...prev, [runningTimerId]: current - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [runningTimerId, cookPlan]);

  useEffect(() => {
    if (!video) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [video, onClose]);

  if (!video) return null;

  const theme = getRegionTheme(video.region);
  const runningStep = cookPlan.steps.find((s) => s.id === runningTimerId);

  // Show the new tab from its first line: reset the panel scroll on
  // desktop; on phones bring the page back up to just under the tabs.
  const selectTab = (id) => {
    setTab(id);
    const body = panelBodyRef.current;
    if (!body) return;
    body.scrollTop = 0;
    const tabs = tabListRef.current;
    const scroller = scrollerRef.current;
    if (tabs && scroller) {
      const gap = body.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom;
      if (gap < 0) scroller.scrollTop += gap;
    }
  };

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
      // Share sheet dismissed
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2400);
  };

  const handleSaveJournal = () => {
    // false = not saved yet (the login screen opened instead)
    if (onSaveJournal(video.id, { note: noteDraft.trim(), rating: ratingDraft }) === false) return;
    setJournalSavedToast(true);
    setTimeout(() => setJournalSavedToast(false), 2000);
  };

  const toggleTimer = (step) =>
    setRunningTimerId((current) => (current === step.id ? null : step.id));
  const resetTimer = (step) => {
    if (runningTimerId === step.id) setRunningTimerId(null);
    setTimerRemaining((prev) => ({ ...prev, [step.id]: step.timerSeconds }));
  };
  const toggleDone = (id) => {
    setDoneSteps((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
    if (runningTimerId === id) setRunningTimerId(null);
  };

  const relatedList = relatedVideos.length > 0 && (
    <section aria-label="Watch next" className="order-last lg:order-none px-4 sm:px-5 pb-5 lg:pb-3">
      <h3 className="text-sm font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400 mb-1.5">
        Watch next
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {relatedVideos.map((rel) => (
          <button
            key={rel.id}
            type="button"
            onClick={() => onSelectVideo(rel)}
            className="group flex items-start gap-2.5 min-w-0 text-left p-1.5 -m-1.5 rounded-xl hover:bg-white dark:hover:bg-charcoal cursor-pointer"
          >
            <span className="relative w-24 sm:w-20 shrink-0 aspect-video rounded-lg overflow-hidden bg-black">
              <img src={youtubeThumb(rel, 'mqdefault')} alt="" loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute bottom-0.5 right-0.5 px-1 rounded text-xs font-bold tabular-nums bg-espresso/85 text-white">
                {rel.durationFormatted}
              </span>
            </span>
            <span className="min-w-0 text-sm font-semibold text-charcoal dark:text-cream line-clamp-3 sm:line-clamp-2 leading-snug group-hover:text-saffron">
              {rel.title}
            </span>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div
      ref={dialogRef}
      data-motion={motion}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 overflow-hidden"
    >
      <div className="anim-backdrop fixed inset-0 bg-espresso/80" onClick={onClose} />

      <div className="anim-sheet relative z-10 w-full max-w-6xl h-full sm:h-auto sm:max-h-[94vh] lg:h-[94vh] flex flex-col rounded-none sm:rounded-3xl bg-cream dark:bg-espresso sm:border border-sand dark:border-umber shadow-2xl overflow-clip">
        {/* Top bar */}
        <div className="flex items-center gap-2 px-3 sm:px-4 h-14 shrink-0 bg-white/95 dark:bg-charcoal/95 border-b border-sand dark:border-umber">
          <span
            style={regionVars(video.region)}
            title={`${video.region} · ${theme.motif}`}
            className="min-w-0 truncate px-2.5 py-1 rounded-full text-xs font-bold bg-(--region)/12 text-(--region) dark:bg-(--region-dark)/20 dark:text-(--region-dark)"
          >
            {video.region === 'Other' ? 'Biryani' : video.region}
          </span>
          <span className="hidden sm:inline-block shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-cream dark:bg-espresso text-taupe-700 dark:text-taupe-200">
            {categoryLabel(video.category)}
          </span>

          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            {wakeLockSupported && (
              <TopButton
                onClick={toggleWakeLock}
                label={wakeLockActive ? 'Screen will stay on' : 'Keep the phone screen on while cooking'}
                active={wakeLockActive}
                activeClass="bg-leaf text-white border-leaf"
                showLabel={wakeLockActive ? 'Screen on' : 'Keep screen on'}
                aria-pressed={wakeLockActive}
              >
                <Smartphone className="w-4 h-4" />
              </TopButton>
            )}
            <TopButton
              onClick={() => onToggleCooked(video.id)}
              label={isCooked ? 'You cooked this. Tap to undo' : 'I cooked this'}
              active={isCooked}
              activeClass="bg-leaf text-white border-leaf"
              showLabel={isCooked ? 'Cooked' : 'I cooked it'}
              aria-pressed={isCooked}
            >
              <Award className="w-4 h-4" />
            </TopButton>
            <TopButton
              onClick={() => onToggleSave(video.id)}
              label={isSaved ? 'Remove from saved' : 'Save for later'}
              showLabel={isSaved ? 'Saved' : 'Save'}
              aria-pressed={isSaved}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-saffron text-saffron' : 'text-taupe-500 dark:text-taupe-300'}`} />
            </TopButton>
            <TopButton onClick={handleShare} label="Share this recipe" showLabel={shareToast ? 'Copied' : 'Share'}>
              {shareToast ? <Check className="w-4 h-4 text-leaf" /> : <Share2 className="w-4 h-4 text-saffron" />}
            </TopButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className="ml-0.5 w-9 h-9 rounded-full bg-charcoal text-cream dark:bg-umber hover:bg-saffron flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Regional pattern strip */}
        <div
          aria-hidden="true"
          className="h-1.5 shrink-0 opacity-70"
          style={{ backgroundImage: regionPattern(video.region), backgroundSize: '8px 8px', backgroundColor: `${theme.accent}14` }}
        />

        {/* Body: one scroll on phones (video sticks on top); two panes on desktop */}
        <div
          ref={scrollerRef}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden lg:overflow-hidden"
          style={{ '--video-h': `${videoHeight}px` }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:h-full w-full">
            {/* Left: video and details. `contents` on phones so the video can stick. */}
            <div className="contents lg:block lg:col-span-7 lg:h-full lg:overflow-y-auto overscroll-contain">
              <div ref={videoBoxRef} className="sticky top-0 z-20 lg:static bg-black">
                <div className="relative w-full aspect-video">
                  <iframe
                    key={`${video.id}-${startSeconds}`}
                    className="absolute inset-0 w-full h-full border-0"
                    src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0${startSeconds > 0 ? `&start=${startSeconds}` : ''}`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>

              {/* Stage chips: one swipeable row */}
              <div className="flex items-center gap-1.5 overflow-x-auto px-4 sm:px-5 py-2 bg-white dark:bg-charcoal border-b border-sand dark:border-umber [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span className="text-sm font-bold uppercase tracking-wider text-taupe-500 dark:text-taupe-400 shrink-0 mr-1">
                  Skip to
                </span>
                {chapters.map((ch) => {
                  const active = startSeconds === ch.seconds && ch.seconds > 0;
                  return (
                    <button
                      key={`${ch.timeLabel}-${ch.label}`}
                      type="button"
                      onClick={() => setStartSeconds(ch.seconds)}
                      aria-pressed={active}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-saffron text-white border-saffron'
                          : 'bg-cream dark:bg-espresso border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron'
                      }`}
                    >
                      <span className={`tabular-nums font-bold ${active ? 'text-white' : 'text-saffron-ink dark:text-saffron'}`}>
                        {ch.timeLabel}
                      </span>
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              {/* Title & details */}
              <div className="px-4 sm:px-5 py-3.5 lg:py-2.5 space-y-1.5 lg:space-y-1">
                <h2 className="text-lg sm:text-xl font-bold text-charcoal dark:text-cream leading-snug">
                  {video.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-taupe-600 dark:text-taupe-300">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChef(video.channel);
                      onClose();
                    }}
                    title={`Show all videos by ${video.channel}`}
                    className="font-bold text-saffron-ink dark:text-saffron hover:underline cursor-pointer"
                  >
                    {video.channel}
                  </button>
                  <span>· {video.viewsFormatted}</span>
                  {[video.publishedText, video.protein, video.language].filter(Boolean).map((fact) => (
                    <span key={fact}>· {fact}</span>
                  ))}
                  {video.isViral ? (
                    <span className="inline-flex items-center gap-0.5 font-bold text-saffron-ink dark:text-saffron">
                      · <Flame className="w-3 h-3" aria-hidden="true" /> 10 lakh+ views
                    </span>
                  ) : video.isTrending ? (
                    <span className="inline-flex items-center gap-0.5 font-bold text-saffron-ink dark:text-saffron">
                      · <TrendingUp className="w-3 h-3" aria-hidden="true" /> Popular
                    </span>
                  ) : null}
                </div>
                {video.description && (
                  <p className="text-sm text-taupe-700 dark:text-taupe-200 leading-relaxed lg:leading-normal">
                    <span className={descOpen ? '' : 'line-clamp-2 lg:line-clamp-1'}>{video.description}</span>
                    <span className="flex items-center gap-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setDescOpen((o) => !o)}
                        className="font-bold text-saffron-ink dark:text-saffron hover:underline cursor-pointer"
                      >
                        {descOpen ? 'Less' : 'More'}
                      </button>
                      <a
                        href={`https://www.youtube.com/watch?v=${video.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-taupe-600 dark:text-taupe-300 hover:text-saffron"
                      >
                        Open on YouTube
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </span>
                  </p>
                )}
              </div>

              {relatedList}
            </div>

            {/* Right: the cooking panel */}
            <aside
              aria-label="Cooking help"
              className="lg:col-span-5 lg:h-full lg:min-h-0 flex flex-col border-t lg:border-t-0 lg:border-l border-sand dark:border-umber bg-cream dark:bg-espresso"
            >
              {/* Recipe summary */}
              <div style={regionVars(video.region)} className="relative shrink-0 px-4 sm:px-5 pt-4 pb-3 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.08] pointer-events-none"
                  style={{ backgroundImage: regionPattern(video.region), backgroundSize: '22px 22px' }}
                />
                <div className="relative flex items-center gap-3">
                  <FlavourRadar profile={flavour} size={58} compact />
                  <div className="min-w-0">
                    <p className="text-sm font-bold uppercase tracking-wider text-(--region) dark:text-(--region-dark)">
                      {video.region === 'Other' ? 'Biryani' : video.region} · {theme.motif}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold text-charcoal dark:text-cream leading-tight truncate">
                      {cookAlong.recipeName}
                    </h3>
                    <p className="text-sm text-taupe-600 dark:text-taupe-300">
                      {describeHeat(flavour.heat)} · {METHOD_SHORT[cookPlan.method]} ·{' '}
                      {formatDuration(cookPlan.totalMinutes)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div
                ref={tabListRef}
                role="tablist"
                aria-label="Cooking help sections"
                className="sticky top-(--video-h) lg:static z-10 shrink-0 flex gap-0.5 overflow-x-auto px-3 sm:px-4 py-2 bg-cream/95 dark:bg-espresso/95 backdrop-blur border-y border-sand dark:border-umber [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {TABS.map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`theater-tab-${t.id}`}
                      aria-selected={active}
                      aria-controls="theater-tabpanel"
                      onClick={() => selectTab(t.id)}
                      className={`shrink-0 inline-flex items-center gap-1 h-9 px-3 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-charcoal text-cream dark:bg-cream dark:text-charcoal'
                          : 'text-taupe-700 dark:text-taupe-200 hover:bg-white dark:hover:bg-charcoal'
                      }`}
                    >
                      {t.label}
                      {t.id === 'steps' && doneSteps.length > 0 && (
                        <span className="text-sm font-bold text-leaf dark:text-leaf-light">
                          {doneSteps.length}/{cookPlan.steps.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab content: the only scrolling area on desktop */}
              <div
                ref={panelBodyRef}
                id="theater-tabpanel"
                role="tabpanel"
                aria-labelledby={`theater-tab-${tab}`}
                className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto overscroll-contain px-4 sm:px-5 py-4"
              >
                {tab === 'ingredients' && (
                  <IngredientsPanel
                    cookAlong={cookAlong}
                    servings={servings}
                    onServingsChange={setServings}
                    checked={checkedIngredients}
                    onToggleChecked={(idx) => setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    shoppingServings={shoppingServings}
                    onAddToShoppingList={() => onAddToShoppingList(video, servings, cookAlong)}
                    onOpenShoppingList={onOpenShoppingList}
                  />
                )}
                {tab === 'steps' && (
                  <StepsPanel
                    plan={cookPlan}
                    timers={timerRemaining}
                    runningId={runningTimerId}
                    onToggleTimer={toggleTimer}
                    onResetTimer={resetTimer}
                    doneSteps={doneSteps}
                    onToggleDone={toggleDone}
                  />
                )}
                {tab === 'plan' && <CookPlanner key={video.id} plan={cookPlan} />}
                {tab === 'sides' && (
                  <SidesPanel
                    region={video.region}
                    pairings={pairings}
                    onSearchPairing={(q) => {
                      onSearchPairing(q);
                      onClose();
                    }}
                  />
                )}
                {tab === 'nextday' && <NextDayDumPanel recipeName={cookAlong.recipeName} />}
                {tab === 'journal' && (
                  <JournalPanel
                    rating={ratingDraft}
                    onRatingChange={setRatingDraft}
                    note={noteDraft}
                    onNoteChange={setNoteDraft}
                    saved={journalSavedToast}
                    onSave={handleSaveJournal}
                    isCooked={isCooked}
                    onToggleCooked={() => onToggleCooked(video.id)}
                  />
                )}
              </div>

              {/* Always-visible actions */}
              <div className="sticky bottom-0 lg:static z-10 shrink-0 flex items-center gap-2 px-4 sm:px-5 py-3 bg-white/95 dark:bg-charcoal/95 backdrop-blur border-t border-sand dark:border-umber">
                {runningStep && (
                  <div className="min-w-0 flex items-center gap-1 pl-1 pr-1.5 h-11 rounded-full bg-saffron/12 border border-saffron">
                    <button
                      type="button"
                      onClick={() => selectTab('steps')}
                      title="Show this step"
                      className="min-w-0 text-left pl-2.5 pr-1 cursor-pointer"
                    >
                      <span className="block text-sm font-bold uppercase tracking-wider text-saffron-ink dark:text-saffron truncate">
                        {runningStep.title}
                      </span>
                      <span role="timer" className="block text-sm font-bold tabular-nums text-charcoal dark:text-cream leading-none">
                        <SteadyClock
                          time={formatClock(timerRemaining[runningStep.id] ?? runningStep.timerSeconds)}
                        />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRunningTimerId(null)}
                      aria-label="Pause timer"
                      className="w-8 h-8 shrink-0 rounded-full bg-saffron text-white flex items-center justify-center cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setCookModeOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-full bg-saffron hover:bg-saffron-hover text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <Hand className="w-4 h-4" aria-hidden="true" />
                  Start cooking
                  <span className="hidden sm:inline font-semibold opacity-85">· step by step</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <Reveal
        show={shareToast}
        role="status"
        className="anim-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-charcoal text-cream text-sm font-bold shadow-lg border border-saffron/60 flex items-center gap-2"
      >
        <Check className="w-4 h-4 text-saffron" />
        Recipe link copied
      </Reveal>
      <Presence show={cookModeOpen}>
        <HandsFreeCookMode open={cookModeOpen} onClose={() => setCookModeOpen(false)} plan={cookPlan} />
      </Presence>
    </div>
  );
}
