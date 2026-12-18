import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Loader2, RotateCcw, Scale, SearchX, Sparkles, X } from 'lucide-react';
import BiryaniAtlasModal from './components/BiryaniAtlasModal';
import BiryaniPassportDrawer from './components/BiryaniPassportDrawer';
import FilterPanel from './components/FilterPanel';
import Footer from './components/Footer';
import Header from './components/Header';
import HeroSpotlight from './components/HeroSpotlight';
import InstallPwaBanner from './components/InstallPwaBanner';
import MobileBottomNav from './components/MobileBottomNav';
import MobileCategoryBento from './components/MobileCategoryBento';
import PantryMatcherModal from './components/PantryMatcherModal';
import QuickFilterBar from './components/QuickFilterBar';
import StyleDuelModal from './components/StyleDuelModal';
import SavedVideosDrawer from './components/SavedVideosDrawer';
import SaveToast from './components/SaveToast';
import TheaterModal from './components/TheaterModal';
import VideoCard from './components/VideoCard';
import {
  fetchBiryaniVideos,
  getCuratedVideos,
  VIDEOS_PER_PAGE,
} from './services/biryaniYoutubeService';
import { mockBiryaniVideos } from './data/mockBiryaniVideos';
import { enrichVideoRecord } from './utils/videoEnrichment';
import { scrollBehavior } from './utils/motion';
import { filterAndSortVideos, suggestFilterRemovals } from './utils/filterVideos';

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayIndexFromKey(dayKey) {
  const [y, m, d] = dayKey.split('-').map(Number);
  // Deterministic integer day number from calendar date (UTC noon avoids DST shifts)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

const STORAGE_DARK_KEY = 'biryaniverse_dark_mode';
const STORAGE_SAVED_KEY = 'biryaniverse_saved_videos';
const STORAGE_WATCHED_KEY = 'biryaniverse_watched_videos';
const STORAGE_ALERTS_KEY = 'biryaniverse_read_alerts';
const STORAGE_CLEARED_ALERTS_KEY = 'biryaniverse_cleared_alerts';
const STORAGE_RECENT_SEARCHES_KEY = 'biryaniverse_recent_searches';
const STORAGE_COOKED_KEY = 'biryaniverse_cooked_videos';
const STORAGE_JOURNAL_KEY = 'biryaniverse_cook_journal';

function getInitialDarkMode() {
  try {
    const stored = localStorage.getItem(STORAGE_DARK_KEY);
    if (stored !== null) return stored === 'true';
    return false;
  } catch {
    return false;
  }
}

function getInitialUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      category: params.get('cat') === 'Recipes' ? 'All' : params.get('cat') || 'All',
      topic: params.get('topic') || '',
      protein: params.get('protein') || 'All',
      language: params.get('lang') || 'All',
      duration: params.get('dur') || 'all',
      sort: params.get('sort') || 'latest',
      view: params.get('view') === 'list' ? 'list' : 'grid',
      search: params.get('q') || '',
      chef: params.get('chef') || '',
      videoId: params.get('v') || '',
    };
  } catch {
    return {
      category: 'All',
      topic: '',
      protein: 'All',
      language: 'All',
      duration: 'all',
      sort: 'latest',
      view: 'grid',
      search: '',
      chef: '',
      videoId: '',
    };
  }
}

export default function App() {
  const initialUrl = useMemo(() => getInitialUrlState(), []);

  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_SAVED_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [watchedIds, setWatchedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_WATCHED_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [readAlertIds, setReadAlertIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_ALERTS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [clearedAlertIds, setClearedAlertIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CLEARED_ALERTS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_RECENT_SEARCHES_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [cookedIds, setCookedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_COOKED_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [journalMap, setJournalMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_JOURNAL_KEY) || '{}');
    } catch {
      return {};
    }
  });

  // Filters & URL-synced view state
  const [activeCategory, setActiveCategory] = useState(initialUrl.category);
  const [selectedTopic, setSelectedTopic] = useState(initialUrl.topic);
  const [selectedProtein, setSelectedProtein] = useState(initialUrl.protein);
  const [selectedLanguage, setSelectedLanguage] = useState(initialUrl.language);
  const [selectedDuration, setSelectedDuration] = useState(initialUrl.duration);
  const [selectedChef, setSelectedChef] = useState(initialUrl.chef);
  const [sortBy, setSortBy] = useState(initialUrl.sort);
  const [viewMode, setViewMode] = useState(initialUrl.view);
  const [searchQuery, setSearchQuery] = useState(initialUrl.search);
  const [committedQuery, setCommittedQuery] = useState(initialUrl.search);

  // Aggregation Engine & Pagination State
  const [videos, setVideos] = useState([]);
  const [visibleCount, setVisibleCount] = useState(VIDEOS_PER_PAGE);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  // True while live YouTube results are still arriving behind curated ones
  const [liveLoading, setLiveLoading] = useState(false);
  // True once a "load more" fetch returns nothing new (end of results or offline)
  const [liveExhausted, setLiveExhausted] = useState(false);
  const [sourceMode, setSourceMode] = useState('curated-archive');

  // Modals & Drawers
  const [activeVideo, setActiveVideo] = useState(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [duelOpen, setDuelOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [pantryActive, setPantryActive] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [todayKey, setTodayKey] = useState(() => getLocalDayKey());
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);

  // Capture browser Add-to-Home-Screen install prompt & installed state
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setPwaInstalled(true);
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Automatically advance Discovery of the Day if tab remains open past midnight
  useEffect(() => {
    const timer = setInterval(() => {
      const current = getLocalDayKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  // Sync Dark Mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_DARK_KEY, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Persist Saved, Watched & Alert Read states
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WATCHED_KEY, JSON.stringify(watchedIds));
    } catch {
      // Ignore
    }
  }, [watchedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ALERTS_KEY, JSON.stringify(readAlertIds));
    } catch {
      // Ignore
    }
  }, [readAlertIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CLEARED_ALERTS_KEY, JSON.stringify(clearedAlertIds));
    } catch {
      // Ignore
    }
  }, [clearedAlertIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENT_SEARCHES_KEY, JSON.stringify(recentSearches));
    } catch {
      // Ignore
    }
  }, [recentSearches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COOKED_KEY, JSON.stringify(cookedIds));
    } catch {
      // Ignore
    }
  }, [cookedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_JOURNAL_KEY, JSON.stringify(journalMap));
    } catch {
      // Ignore
    }
  }, [journalMap]);

  // Sync Filter & Modal State to URLSearchParams
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'All') params.set('cat', activeCategory);
      if (selectedTopic) params.set('topic', selectedTopic);
      if (selectedProtein !== 'All') params.set('protein', selectedProtein);
      if (selectedLanguage !== 'All') params.set('lang', selectedLanguage);
      if (selectedDuration !== 'all') params.set('dur', selectedDuration);
      if (selectedChef) params.set('chef', selectedChef);
      if (sortBy !== 'latest') params.set('sort', sortBy);
      if (viewMode !== 'grid') params.set('view', viewMode);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (activeVideo?.id) params.set('v', activeVideo.id);

      const queryStr = params.toString();
      const nextUrl = queryStr
        ? `${window.location.pathname}?${queryStr}`
        : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history errors
    }
  }, [
    activeCategory,
    selectedTopic,
    selectedProtein,
    selectedLanguage,
    selectedDuration,
    selectedChef,
    sortBy,
    viewMode,
    searchQuery,
    activeVideo,
  ]);

  // Show Back to Top button on scroll
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Debounce live search query for network fetches
  useEffect(() => {
    const timer = setTimeout(() => {
      setCommittedQuery(searchQuery);
    }, 450);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const effectiveSearchQuery = useMemo(() => {
    return [
      committedQuery.trim(),
      selectedChef,
      selectedTopic && selectedTopic !== 'Trending 500K+' ? selectedTopic : '',
      selectedProtein !== 'All' ? selectedProtein : '',
    ]
      .filter(Boolean)
      .join(' ');
  }, [committedQuery, selectedChef, selectedTopic, selectedProtein]);

  // Reset visible batch to 12 whenever client filters change
  useEffect(() => {
    setVisibleCount(VIDEOS_PER_PAGE);
  }, [
    activeCategory,
    selectedTopic,
    selectedProtein,
    selectedLanguage,
    selectedDuration,
    selectedChef,
    sortBy,
    searchQuery,
  ]);

  // Initial & query/category-driven Page 1 Fetch
  useEffect(() => {
    let cancelled = false;
    setPage(1);
    setVisibleCount(VIDEOS_PER_PAGE);
    setLiveExhausted(false);

    // Show matching curated videos immediately; live results merge in after.
    const curated = getCuratedVideos(effectiveSearchQuery, activeCategory);
    if (curated.length > 0) {
      setVideos(curated);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setLiveLoading(true);

    fetchBiryaniVideos(effectiveSearchQuery, 1, activeCategory)
      .then((res) => {
        if (cancelled) return;
        if (res.videos.length > 0 || curated.length === 0) setVideos(res.videos);
        setSourceMode(res.source);
        if (res.source === 'curated-archive') setLiveExhausted(true);

        if (initialUrl.videoId && !activeVideo) {
          const found = res.videos.find((v) => v.id === initialUrl.videoId);
          if (found) setActiveVideo(found);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setLiveLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveSearchQuery, activeCategory]);

  const handleLoadMore = async () => {
    if (loadingMore) return;

    // 1. Immediately reveal the next batch of 12 already-fetched videos
    const nextVisible = visibleCount + VIDEOS_PER_PAGE;
    setVisibleCount(nextVisible);

    // 2. Fetch page + 1 only when the buffer of already-loaded videos runs low
    if (filteredVideos.length - nextVisible > VIDEOS_PER_PAGE) return;
    setLoadingMore(true);
    setLiveExhausted(false);
    const nextPage = page + 1;

    try {
      const res = await fetchBiryaniVideos(effectiveSearchQuery, nextPage, activeCategory);
      const seen = new Set(videos.map((v) => v.id));
      const fresh = res.videos.filter((v) => !seen.has(v.id));
      if (fresh.length === 0) {
        setLiveExhausted(true);
        return;
      }
      setVideos((prev) => {
        const prevIds = new Set(prev.map((v) => v.id));
        return [...prev, ...fresh.filter((v) => !prevIds.has(v.id))];
      });
      setPage(nextPage);
      if (res.source === 'live-aggregated') setSourceMode('live-aggregated');
    } finally {
      setLoadingMore(false);
    }
  };

  const toggleSave = useCallback((id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  // Save/remove with a confirmation toast that offers Undo
  const [saveToast, setSaveToast] = useState(null);
  const handleToggleSave = useCallback(
    (id) => {
      const willSave = !savedIds.includes(id);
      toggleSave(id);
      setSaveToast({ key: Date.now(), id, saved: willSave });
    },
    [savedIds, toggleSave]
  );
  const undoSaveToggle = useCallback(() => {
    if (saveToast) toggleSave(saveToast.id);
    setSaveToast(null);
  }, [saveToast, toggleSave]);
  const dismissSaveToast = useCallback(() => setSaveToast(null), []);

  const toggleCooked = useCallback((id) => {
    setCookedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const saveJournalEntry = useCallback((id, entry) => {
    setJournalMap((prev) => ({
      ...prev,
      [id]: { ...entry, updatedAt: Date.now() },
    }));
  }, []);

  const recordSearchTerm = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  }, []);

  const openVideoTheater = useCallback((video) => {
    setActiveVideo(video);
    setWatchedIds((prev) => (prev.includes(video.id) ? prev : [...prev, video.id]));
  }, []);

  const resetFilters = () => {
    setActiveCategory('All');
    setSelectedTopic('');
    setSelectedProtein('All');
    setSelectedLanguage('All');
    setSelectedDuration('all');
    setSelectedChef('');
    setPantryActive(false);
    setSearchQuery('');
    setCommittedQuery('');
  };

  const hasActiveFilters =
    activeCategory !== 'All' ||
    Boolean(selectedTopic) ||
    selectedProtein !== 'All' ||
    selectedLanguage !== 'All' ||
    selectedDuration !== 'all' ||
    Boolean(selectedChef) ||
    Boolean(searchQuery.trim());

  // Multi-Dimensional Filtering & Sorting (logic lives in utils/filterVideos)
  const filterState = useMemo(
    () => ({
      category: activeCategory,
      topic: selectedTopic,
      protein: selectedProtein,
      language: selectedLanguage,
      duration: selectedDuration,
      chef: selectedChef,
      search: searchQuery,
      sort: sortBy,
    }),
    [
      activeCategory,
      selectedTopic,
      selectedProtein,
      selectedLanguage,
      selectedDuration,
      selectedChef,
      searchQuery,
      sortBy,
    ]
  );
  const filteredVideos = useMemo(
    () => filterAndSortVideos(videos, filterState),
    [videos, filterState]
  );

  // Empty state: which single filter to drop to get results back
  const emptyStateSuggestions = useMemo(
    () =>
      !loading && filteredVideos.length === 0
        ? suggestFilterRemovals(videos, filterState).slice(0, 3)
        : [],
    [loading, filteredVideos.length, videos, filterState]
  );
  const applyFilterPatch = (patch) => {
    if ('search' in patch) {
      setSearchQuery(patch.search);
      setCommittedQuery(patch.search);
    }
    if ('topic' in patch) setSelectedTopic(patch.topic);
    if ('protein' in patch) setSelectedProtein(patch.protein);
    if ('duration' in patch) setSelectedDuration(patch.duration);
    if ('language' in patch) setSelectedLanguage(patch.language);
    if ('chef' in patch) setSelectedChef(patch.chef);
    if ('category' in patch) setActiveCategory(patch.category);
  };

  const visibleVideos = useMemo(
    () => filteredVideos.slice(0, visibleCount),
    [filteredVideos, visibleCount]
  );

  // Infinite scroll: load the next batch when a sentinel below the feed comes
  // within ~800px of the viewport. The Load more button stays as a fallback.
  const loadMoreSentinelRef = useRef(null);
  const handleLoadMoreRef = useRef(handleLoadMore);
  useEffect(() => {
    handleLoadMoreRef.current = handleLoadMore;
  });
  const autoLoadBlocked =
    loading ||
    loadingMore ||
    (visibleVideos.length >= filteredVideos.length && (liveLoading || liveExhausted));
  useEffect(() => {
    const el = loadMoreSentinelRef.current;
    if (!el || autoLoadBlocked || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) handleLoadMoreRef.current();
      },
      { rootMargin: '0px 0px 800px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // Re-observe after each batch so a still-visible sentinel triggers again.
  }, [autoLoadBlocked, visibleCount, videos.length]);

  // Deterministic Daily "Discovery of the Day" across top viral recipes & documentaries
  const dailySpotlightPool = useMemo(() => {
    const enrichedCurated = mockBiryaniVideos.map(enrichVideoRecord);
    const topPool = enrichedCurated.filter(
      (v) => v.isViral || v.isTrending || v.category === 'Documentaries'
    );
    return topPool.length > 0 ? topPool : enrichedCurated;
  }, []);

  const featuredVideo = useMemo(() => {
    if (dailySpotlightPool.length > 0) {
      const dayIdx = getDayIndexFromKey(todayKey);
      const dailyPick = dailySpotlightPool[dayIdx % dailySpotlightPool.length];
      // Prefer live-merged version from `videos` if present, otherwise dailyPick directly
      return videos.find((v) => v.id === dailyPick.id) || dailyPick;
    }
    return filteredVideos[0] || videos[0] || null;
  }, [dailySpotlightPool, todayKey, videos, filteredVideos]);

  const hotTopicChannelCount = useMemo(() => {
    if (!featuredVideo) return 0;
    const channels = new Set(
      videos
        .filter(
          (v) =>
            v.region === featuredVideo.region ||
            (featuredVideo.hotTopicKey && v.hotTopicKey === featuredVideo.hotTopicKey)
        )
        .map((v) => v.channel)
    );
    return channels.size;
  }, [videos, featuredVideo]);

  // Viral 500K+ / 1M+ & Masterclass Alerts for Notification Bell
  const viralNotifications = useMemo(() => {
    return videos
      .filter(
        (v) =>
          (v.isTrending || v.durationSeconds > 1800) &&
          !clearedAlertIds.includes(v.id)
      )
      .slice(0, 8);
  }, [videos, clearedAlertIds]);

  const videoLookup = useMemo(() => {
    const map = new Map();
    mockBiryaniVideos.map(enrichVideoRecord).forEach((v) => map.set(v.id, v));
    videos.forEach((v) => map.set(v.id, v));
    return map;
  }, [videos]);

  const savedVideos = useMemo(
    () => savedIds.map((id) => videoLookup.get(id)).filter(Boolean),
    [savedIds, videoLookup]
  );

  const cookedVideos = useMemo(
    () => cookedIds.map((id) => videoLookup.get(id)).filter(Boolean),
    [cookedIds, videoLookup]
  );

  const journalEntries = useMemo(() => {
    const ids = new Set([...cookedIds, ...Object.keys(journalMap)]);
    return Array.from(ids)
      .map((id) => {
        const video = videoLookup.get(id);
        if (!video) return null;
        const entry = journalMap[id] || {};
        return {
          video,
          note: entry.note || '',
          rating: entry.rating || 0,
        };
      })
      .filter(Boolean);
  }, [cookedIds, journalMap, videoLookup]);

  // Related Videos inside Theater Modal
  const relatedVideos = useMemo(() => {
    if (!activeVideo) return [];
    return videos
      .filter((v) => v.id !== activeVideo.id)
      .sort((a, b) => {
        const aScore =
          (a.region === activeVideo.region ? 2 : 0) +
          (a.protein === activeVideo.protein ? 1 : 0) +
          (a.category === activeVideo.category ? 1 : 0);
        const bScore =
          (b.region === activeVideo.region ? 2 : 0) +
          (b.protein === activeVideo.protein ? 1 : 0) +
          (b.category === activeVideo.category ? 1 : 0);
        return bScore - aScore;
      })
      .slice(0, 3);
  }, [videos, activeVideo]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] dark:bg-[#181512] text-[#24211E] dark:text-[#FFF8ED] transition-colors">
      <Header
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={(val) => {
          setCommittedQuery(val);
          recordSearchTerm(val);
        }}
        recentSearches={recentSearches}
        onSelectSuggestion={(term) => {
          setSearchQuery(term);
          setCommittedQuery(term);
          recordSearchTerm(term);
        }}
        onClearRecentSearches={() => setRecentSearches([])}
        savedCount={savedIds.length}
        onOpenSaved={() => setSavedDrawerOpen(true)}
        cookedCount={cookedIds.length}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenPantryMatcher={() => setPantryOpen(true)}
        onOpenDuel={() => setDuelOpen(true)}
        pantryActive={pantryActive}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        notifications={viralNotifications}
        readNotificationIds={readAlertIds}
        onMarkAllNotificationsRead={() =>
          setReadAlertIds(viralNotifications.map((n) => n.id))
        }
        onClearAllNotifications={() =>
          setClearedAlertIds((prev) => [
            ...new Set([...prev, ...viralNotifications.map((n) => n.id)]),
          ])
        }
        onSelectVideo={openVideoTheater}
        activeFilterCount={
          (selectedTopic ? 1 : 0) +
          (selectedProtein !== 'All' ? 1 : 0) +
          (selectedLanguage !== 'All' ? 1 : 0) +
          (selectedDuration !== 'all' ? 1 : 0) +
          (selectedChef ? 1 : 0) +
          (sortBy !== 'latest' ? 1 : 0)
        }
        onOpenFilters={() => setFilterPanelOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-7">
        {/* Clean Mobile Bento Category Switcher (scrolls naturally, zero sticky header bloat) */}
        <MobileCategoryBento
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <QuickFilterBar
          selectedTopic={selectedTopic}
          onTopicChange={setSelectedTopic}
          selectedProtein={selectedProtein}
          onProteinChange={setSelectedProtein}
          selectedDuration={selectedDuration}
          onDurationChange={setSelectedDuration}
          moreFilterCount={
            (selectedLanguage !== 'All' ? 1 : 0) +
            (sortBy !== 'latest' ? 1 : 0) +
            (selectedChef ? 1 : 0)
          }
          onOpenFilters={() => setFilterPanelOpen(true)}
        />

        {/* Editorial Hero Spotlight Card (shown when browsing unfiltered main feed) */}
        {!hasActiveFilters && featuredVideo && (
          <HeroSpotlight
            video={featuredVideo}
            todayKey={todayKey}
            hotTopicChannelCount={hotTopicChannelCount}
            isSaved={savedIds.includes(featuredVideo.id)}
            isWatched={watchedIds.includes(featuredVideo.id)}
            onToggleSave={handleToggleSave}
            onSelectChef={(chef) => setSelectedChef(chef)}
            onWatch={openVideoTheater}
          />
        )}

        {/* Individually Dismissible Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#6E645A] dark:text-[#B5AA9D] mr-1">
                {filteredVideos.length} {filteredVideos.length === 1 ? 'result' : 'results'}:
              </span>
              {activeCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setActiveCategory('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22] font-semibold hover:bg-[#E58A22]/25 cursor-pointer"
                >
                  {activeCategory}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedTopic && (
                <button
                  type="button"
                  onClick={() => setSelectedTopic('')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#477447]/15 text-[#477447] dark:text-[#8CCF8C] font-semibold hover:bg-[#477447]/25 cursor-pointer"
                >
                  {selectedTopic}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedChef && (
                <button
                  type="button"
                  onClick={() => setSelectedChef('')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#24211E] dark:bg-[#FFF8ED] text-[#FFF8ED] dark:text-[#24211E] font-semibold cursor-pointer"
                >
                  Chef: {selectedChef}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedProtein !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedProtein('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] font-semibold hover:border-[#E58A22] cursor-pointer"
                >
                  {selectedProtein}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedLanguage !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedLanguage('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] font-semibold hover:border-[#E58A22] cursor-pointer"
                >
                  {selectedLanguage}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedDuration !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedDuration('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] font-semibold hover:border-[#E58A22] cursor-pointer"
                >
                  {selectedDuration === 'quick'
                    ? 'Quick (<10m)'
                    : selectedDuration === 'standard'
                      ? 'Standard (10–30m)'
                      : 'Masterclass (30m+)'}
                  <X className="w-3 h-3" />
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCommittedQuery('');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] font-semibold hover:border-[#E58A22] cursor-pointer"
                >
                  &ldquo;{searchQuery.trim()}&rdquo;
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-bold text-[#E58A22] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset all
            </button>
          </div>
        )}

        {/* Video Feed */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-[#EADFCF]/60 dark:bg-[#352F29]" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-1/3 rounded bg-[#EADFCF] dark:bg-[#352F29]" />
                  <div className="h-4 w-5/6 rounded bg-[#EADFCF] dark:bg-[#352F29]" />
                  <div className="h-3 w-1/2 rounded bg-[#EADFCF] dark:bg-[#352F29]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div
            role="status"
            className="text-center py-14 px-6 rounded-3xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29]"
          >
            <div className="w-14 h-14 rounded-full bg-[#E58A22]/15 text-[#E58A22] flex items-center justify-center mx-auto mb-4">
              <SearchX className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#24211E] dark:text-[#FFF8ED] mb-2">
              {searchQuery.trim()
                ? `No videos for “${searchQuery.trim()}”`
                : 'No videos match these filters'}
            </h2>
            <p className="text-sm text-[#6E645A] dark:text-[#B5AA9D] max-w-md mx-auto">
              {emptyStateSuggestions.length > 0
                ? 'Try removing one filter:'
                : searchQuery.trim()
                  ? 'Nothing matched in our hand-picked videos or live YouTube results. Check the spelling or try a shorter search.'
                  : 'Nothing in the feed matches this combination yet.'}
            </p>

            {emptyStateSuggestions.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {emptyStateSuggestions.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => applyFilterPatch(s.patch)}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-semibold bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-[#C97110] dark:text-[#E58A22]" aria-hidden="true" />
                    Remove {s.label}
                    <span className="text-xs font-medium text-[#6E645A] dark:text-[#B5AA9D]">
                      · {s.count} {s.count === 1 ? 'video' : 'videos'}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-6">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-full text-sm font-bold bg-[#E58A22] text-white hover:bg-[#CF7816] transition-colors cursor-pointer"
              >
                Clear all filters
              </button>
              {searchQuery.trim() && (
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    /\bbiryani\b/i.test(searchQuery) ? searchQuery.trim() : `biryani ${searchQuery.trim()}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#C97110] dark:text-[#E58A22] hover:underline"
                >
                  Search YouTube instead ↗
                </a>
              )}
            </div>
          </div>
        ) : (
          <div
            className={
              viewMode === 'list'
                ? 'space-y-4'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
            }
          >
            {visibleVideos.map((video, idx) => (
              <Fragment key={video.id}>
                <VideoCard
                  video={video}
                  viewMode={viewMode === 'list' ? 'list' : 'grid'}
                  isSaved={savedIds.includes(video.id)}
                  isWatched={watchedIds.includes(video.id)}
                  isCooked={cookedIds.includes(video.id)}
                  onToggleSave={handleToggleSave}
                  onSelectChef={(chef) => setSelectedChef(chef)}
                  onWatch={openVideoTheater}
                />
                {/* Mobile-only Style Duel prompt, placed after the first 6 videos */}
                {idx === 5 && (
                  <button
                    type="button"
                    onClick={() => setDuelOpen(true)}
                    className="md:hidden col-span-full w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#E58A22]/40 text-left cursor-pointer"
                  >
                    <span>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#C97110] dark:text-[#E58A22]">
                        Can&rsquo;t decide? Cook this or that
                      </span>
                      <span className="block font-serif text-base font-semibold text-[#24211E] dark:text-[#FFF8ED]">
                        Kachchi or Pukki, Ambur or Dindigul
                      </span>
                    </span>
                    <Scale className="w-5 h-5 text-[#E58A22] shrink-0" aria-hidden="true" />
                  </button>
                )}
              </Fragment>
            ))}
          </div>
        )}

        {/* Infinite-scroll sentinel + Load more fallback (12 videos per batch) */}
        {!loading && filteredVideos.length > 0 && (
          <div className="flex flex-col items-center pt-4 gap-2" aria-live="polite">
            <div ref={loadMoreSentinelRef} aria-hidden="true" className="h-px w-full" />
            {visibleVideos.length >= filteredVideos.length && liveLoading ? (
              <p className="inline-flex items-center gap-2 text-sm text-[#6E645A] dark:text-[#B5AA9D]">
                <Loader2 className="w-4 h-4 animate-spin text-[#E58A22]" />
                Finding more videos on YouTube…
              </p>
            ) : visibleVideos.length >= filteredVideos.length && liveExhausted && !loadingMore ? (
              <div className="text-center space-y-1">
                <p className="text-sm font-semibold text-[#24211E] dark:text-[#FFF8ED]">
                  That&rsquo;s everything for now
                </p>
                <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D]">
                  Showing all {filteredVideos.length} videos.{' '}
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="font-bold text-[#C97110] dark:text-[#E58A22] hover:underline cursor-pointer"
                  >
                    Try loading more
                  </button>
                </p>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-full text-sm font-bold bg-[#E58A22] hover:bg-[#CF7816] border border-[#E58A22] hover:border-[#CF7816] disabled:opacity-65 disabled:cursor-wait text-white shadow-sm hover:shadow transition-colors cursor-pointer"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading more videos…
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Load more videos
                    </>
                  )}
                </button>
                <span className="text-xs text-[#85796D] dark:text-[#A3988C]">
                  Showing {visibleVideos.length} of {filteredVideos.length} videos
                </span>
              </>
            )}
          </div>
        )}
      </main>

      <Footer
        onCategoryChange={setActiveCategory}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenPantryMatcher={() => setPantryOpen(true)}
        onOpenDuel={() => setDuelOpen(true)}
        onOpenSaved={() => setSavedDrawerOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
        canInstallPwa={Boolean(deferredInstallPrompt) && !pwaInstalled}
        onInstallPwa={async () => {
          if (!deferredInstallPrompt) return;
          await deferredInstallPrompt.prompt();
          setDeferredInstallPrompt(null);
        }}
      />

      <SavedVideosDrawer
        isOpen={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedVideos={savedVideos}
        watchedIds={watchedIds}
        onSelectVideo={openVideoTheater}
        onRemoveSaved={handleToggleSave}
      />

      <FilterPanel
        isOpen={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
        selectedProtein={selectedProtein}
        onProteinChange={setSelectedProtein}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        selectedDuration={selectedDuration}
        onDurationChange={setSelectedDuration}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={filteredVideos.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <TheaterModal
        video={activeVideo}
        relatedVideos={relatedVideos}
        isSaved={activeVideo ? savedIds.includes(activeVideo.id) : false}
        isCooked={activeVideo ? cookedIds.includes(activeVideo.id) : false}
        journalEntry={activeVideo ? journalMap[activeVideo.id] : null}
        onToggleSave={handleToggleSave}
        onToggleCooked={toggleCooked}
        onSaveJournal={saveJournalEntry}
        onSelectChef={(chef) => setSelectedChef(chef)}
        onSearchPairing={(query) => {
          resetFilters();
          setSearchQuery(query);
          setCommittedQuery(query);
          recordSearchTerm(query);
        }}
        onSelectVideo={openVideoTheater}
        onClose={() => setActiveVideo(null)}
      />

      <BiryaniAtlasModal
        isOpen={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        onSelectRegion={(topic) => {
          setActiveCategory('Regional Styles');
          setSelectedTopic(topic);
        }}
      />

      <StyleDuelModal
        isOpen={duelOpen}
        onClose={() => setDuelOpen(false)}
        videos={videos}
        onWatch={(video) => {
          setDuelOpen(false);
          openVideoTheater(video);
        }}
        onSearch={(query) => {
          setDuelOpen(false);
          resetFilters();
          setSearchQuery(query);
          setCommittedQuery(query);
          recordSearchTerm(query);
        }}
      />

      <PantryMatcherModal
        isOpen={pantryOpen}
        onClose={() => setPantryOpen(false)}
        onApplyMatch={(match) => {
          setActiveCategory('All');
          setSelectedTopic(match.topic || '');
          setSelectedDuration(match.duration || 'all');
          if (!match.topic && match.query) {
            setSearchQuery(match.query);
            setCommittedQuery(match.query);
          } else {
            setSearchQuery('');
            setCommittedQuery('');
          }
          setPantryActive(true);
        }}
      />

      <BiryaniPassportDrawer
        isOpen={passportOpen}
        onClose={() => setPassportOpen(false)}
        cookedVideos={cookedVideos}
        journalEntries={journalEntries}
        onSelectVideo={openVideoTheater}
      />

      <MobileBottomNav
        savedCount={savedIds.length}
        cookedCount={cookedIds.length}
        pantryActive={pantryActive}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenPantryMatcher={() => setPantryOpen(true)}
        onOpenSaved={() => setSavedDrawerOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
      />

      <InstallPwaBanner
        deferredPrompt={deferredInstallPrompt}
        onPromptConsumed={() => setDeferredInstallPrompt(null)}
        isInstalled={pwaInstalled}
      />

      <SaveToast
        toast={saveToast}
        onUndo={undoSaveToggle}
        onDismiss={dismissSaveToast}
        onOpenSaved={() => {
          setSaveToast(null);
          setSavedDrawerOpen(true);
        }}
      />

      {/* Floating Back to Top Button (hidden while the save toast is up) */}
      {showBackToTop && !saveToast && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
          aria-label="Back to top"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 p-3 rounded-full bg-[#24211E] dark:bg-[#E58A22] text-[#FFF8ED] shadow-lg hover:scale-105 transition-transform cursor-pointer border border-[#E58A22]/40"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
